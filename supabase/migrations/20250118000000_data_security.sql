-- Enable pgcrypto extension if it's not already enabled
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Create encryption functions using Supabase's built-in pgp_sym_encrypt and pgp_sym_decrypt
-- We'll use environment variables for the encryption key through Supabase's secrets management

-- Function to encrypt data
CREATE OR REPLACE FUNCTION encrypt_data(data TEXT, key TEXT DEFAULT current_setting('app.encryption_key', true))
RETURNS TEXT AS $$
BEGIN
    IF data IS NULL THEN
        RETURN NULL;
    END IF;
    RETURN encode(pgp_sym_encrypt(data, key)::bytea, 'base64');
EXCEPTION
    WHEN OTHERS THEN
        RAISE WARNING 'Error encrypting data: %', SQLERRM;
        RETURN NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to decrypt data
CREATE OR REPLACE FUNCTION decrypt_data(data TEXT, key TEXT DEFAULT current_setting('app.encryption_key', true))
RETURNS TEXT AS $$
BEGIN
    IF data IS NULL THEN
        RETURN NULL;
    END IF;
    RETURN pgp_sym_decrypt(decode(data, 'base64')::bytea, key);
EXCEPTION
    WHEN OTHERS THEN
        RAISE WARNING 'Error decrypting data: %', SQLERRM;
        RETURN NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Table modifications for sensitive financial data

-- 1. Add encrypted columns to financial_profiles
ALTER TABLE public.financial_profiles 
    ADD COLUMN IF NOT EXISTS encrypted_income TEXT,
    ADD COLUMN IF NOT EXISTS encrypted_monthly_expenses TEXT,
    ADD COLUMN IF NOT EXISTS encrypted_savings TEXT,
    ADD COLUMN IF NOT EXISTS encrypted_debt TEXT;

-- 2. Add encrypted columns to transactions
ALTER TABLE public.transactions 
    ADD COLUMN IF NOT EXISTS encrypted_amount TEXT,
    ADD COLUMN IF NOT EXISTS encrypted_description TEXT;

-- 3. Create new column for Plaid access tokens in a separate secure table
CREATE TABLE IF NOT EXISTS public.plaid_connections (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    institution_id TEXT NOT NULL,
    institution_name TEXT NOT NULL,
    encrypted_access_token TEXT NOT NULL,
    item_id TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    CONSTRAINT user_institution_unique UNIQUE (user_id, institution_id)
);

-- Enable RLS on the new table
ALTER TABLE public.plaid_connections ENABLE ROW LEVEL SECURITY;

-- Create policy for users to view only their own connections
CREATE POLICY "Users can view their own Plaid connections"
ON public.plaid_connections
FOR SELECT
USING (auth.uid() = user_id);

-- Service role only policies for updating sensitive data
CREATE POLICY "Service role can manage Plaid connections"
ON public.plaid_connections
FOR ALL
USING (auth.role() = 'service_role');

-- 4. Create secure views that automatically decrypt data for authorized users

-- View for financial profiles with decrypted data
CREATE OR REPLACE VIEW public.secure_financial_profiles AS
SELECT
    id,
    user_id,
    CASE 
        WHEN auth.uid() = user_id OR auth.role() = 'service_role' THEN 
            CASE 
                WHEN encrypted_income IS NOT NULL THEN 
                    decrypt_data(encrypted_income)::DECIMAL(12,2)
                ELSE income
            END
        ELSE NULL
    END AS income,
    CASE 
        WHEN auth.uid() = user_id OR auth.role() = 'service_role' THEN 
            CASE 
                WHEN encrypted_monthly_expenses IS NOT NULL THEN 
                    decrypt_data(encrypted_monthly_expenses)::DECIMAL(12,2)
                ELSE monthly_expenses
            END
        ELSE NULL
    END AS monthly_expenses,
    CASE 
        WHEN auth.uid() = user_id OR auth.role() = 'service_role' THEN 
            CASE 
                WHEN encrypted_savings IS NOT NULL THEN 
                    decrypt_data(encrypted_savings)::DECIMAL(12,2)
                ELSE savings
            END
        ELSE NULL
    END AS savings,
    CASE 
        WHEN auth.uid() = user_id OR auth.role() = 'service_role' THEN 
            CASE 
                WHEN encrypted_debt IS NOT NULL THEN 
                    decrypt_data(encrypted_debt)::DECIMAL(12,2)
                ELSE debt
            END
        ELSE NULL
    END AS debt,
    credit_score,
    created_at,
    updated_at
FROM public.financial_profiles;

-- View for transactions with decrypted data
CREATE OR REPLACE VIEW public.secure_transactions AS
SELECT
    id,
    user_id,
    account_id,
    date,
    CASE 
        WHEN auth.uid() = user_id OR auth.role() = 'service_role' THEN 
            CASE 
                WHEN encrypted_amount IS NOT NULL THEN 
                    decrypt_data(encrypted_amount)::DECIMAL(12,2)
                ELSE amount
            END
        ELSE NULL
    END AS amount,
    CASE 
        WHEN auth.uid() = user_id OR auth.role() = 'service_role' THEN 
            CASE 
                WHEN encrypted_description IS NOT NULL THEN 
                    decrypt_data(encrypted_description)
                ELSE description
            END
        ELSE NULL
    END AS description,
    category,
    created_at
FROM public.transactions;

-- 5. Create triggers to automatically encrypt data on insert/update

-- Trigger for financial_profiles
CREATE OR REPLACE FUNCTION encrypt_financial_profile_data()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        NEW.encrypted_income := encrypt_data(NEW.income::TEXT);
        NEW.encrypted_monthly_expenses := encrypt_data(NEW.monthly_expenses::TEXT);
        NEW.encrypted_savings := encrypt_data(NEW.savings::TEXT);
        NEW.encrypted_debt := encrypt_data(NEW.debt::TEXT);
        RETURN NEW;
    ELSIF TG_OP = 'UPDATE' THEN
        IF NEW.income IS DISTINCT FROM OLD.income THEN
            NEW.encrypted_income := encrypt_data(NEW.income::TEXT);
        END IF;
        IF NEW.monthly_expenses IS DISTINCT FROM OLD.monthly_expenses THEN
            NEW.encrypted_monthly_expenses := encrypt_data(NEW.monthly_expenses::TEXT);
        END IF;
        IF NEW.savings IS DISTINCT FROM OLD.savings THEN
            NEW.encrypted_savings := encrypt_data(NEW.savings::TEXT);
        END IF;
        IF NEW.debt IS DISTINCT FROM OLD.debt THEN
            NEW.encrypted_debt := encrypt_data(NEW.debt::TEXT);
        END IF;
        RETURN NEW;
    END IF;
    RETURN NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER encrypt_financial_profile_trigger
BEFORE INSERT OR UPDATE ON public.financial_profiles
FOR EACH ROW
EXECUTE FUNCTION encrypt_financial_profile_data();

-- Trigger for transactions
CREATE OR REPLACE FUNCTION encrypt_transaction_data()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        NEW.encrypted_amount := encrypt_data(NEW.amount::TEXT);
        NEW.encrypted_description := encrypt_data(NEW.description);
        RETURN NEW;
    ELSIF TG_OP = 'UPDATE' THEN
        IF NEW.amount IS DISTINCT FROM OLD.amount THEN
            NEW.encrypted_amount := encrypt_data(NEW.amount::TEXT);
        END IF;
        IF NEW.description IS DISTINCT FROM OLD.description THEN
            NEW.encrypted_description := encrypt_data(NEW.description);
        END IF;
        RETURN NEW;
    END IF;
    RETURN NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER encrypt_transaction_trigger
BEFORE INSERT OR UPDATE ON public.transactions
FOR EACH ROW
EXECUTE FUNCTION encrypt_transaction_data();

-- 6. Create a function to securely store Plaid tokens
CREATE OR REPLACE FUNCTION store_plaid_token(
    p_user_id UUID,
    p_institution_id TEXT,
    p_institution_name TEXT,
    p_access_token TEXT,
    p_item_id TEXT
)
RETURNS UUID AS $$
DECLARE
    v_connection_id UUID;
BEGIN
    -- Check if connection already exists for this user and institution
    SELECT id INTO v_connection_id
    FROM public.plaid_connections
    WHERE user_id = p_user_id AND institution_id = p_institution_id;
    
    -- Insert or update connection
    IF v_connection_id IS NULL THEN
        INSERT INTO public.plaid_connections (
            user_id, 
            institution_id, 
            institution_name, 
            encrypted_access_token, 
            item_id
        )
        VALUES (
            p_user_id, 
            p_institution_id, 
            p_institution_name, 
            encrypt_data(p_access_token), 
            p_item_id
        )
        RETURNING id INTO v_connection_id;
    ELSE
        UPDATE public.plaid_connections
        SET 
            institution_name = p_institution_name,
            encrypted_access_token = encrypt_data(p_access_token),
            item_id = p_item_id,
            updated_at = NOW()
        WHERE id = v_connection_id;
    END IF;
    
    -- Log the action securely
    INSERT INTO public.audit_logs (
        user_id,
        action,
        resource_type,
        resource_id,
        metadata
    ) VALUES (
        p_user_id,
        'plaid_connection_updated',
        'plaid_connections',
        v_connection_id,
        jsonb_build_object(
            'institution_id', p_institution_id,
            'institution_name', p_institution_name,
            'token_updated', NOW()
        )
    );
    
    RETURN v_connection_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
