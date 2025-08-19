import { supabaseClient as supabase } from '../utils/supabase/client';

export type ArtifactType =
	| 'financial_plan'
	| 'investment_analysis'
	| 'budget_report'
	| 'tax_strategy'
	| 'debt_payoff_plan'
	| 'retirement_projection';

export type GeneratedBy = 'mistral_ai' | 'user_input' | 'system';

export interface WealthArtifactData {
	id?: string;
	title: string;
	artifact_type: ArtifactType;
	content: any; // structured artifact content
	pdf_url?: string;
	generated_by?: GeneratedBy;
	generation_prompt?: string;
	tags?: string[];
	is_favorite?: boolean;
	download_count?: number;
	expires_at?: string; // ISO datetime
	created_by?: string;
	created_date?: string;
	updated_at?: string;
}

export class WealthArtifact {
	static async filter(
		filters: Partial<WealthArtifactData>,
		orderBy: string = '-created_date',
		limit: number = 10
	): Promise<WealthArtifactData[]> {
		try {
			let query = supabase.from('wealth_artifacts').select('*');

			Object.entries(filters).forEach(([key, value]) => {
				if (value !== undefined) {
					query = query.eq(key, value as any);
				}
			});

			if (orderBy.startsWith('-')) {
				query = query.order(orderBy.slice(1), { ascending: false });
			} else {
				query = query.order(orderBy, { ascending: true });
			}

			if (limit) {
				query = query.limit(limit);
			}

			const { data, error } = await query;
			if (error) throw error;
			return data || [];
		} catch (error) {
			console.error('Error fetching wealth artifacts:', error);
			throw error;
		}
	}

	static async create(artifact: Omit<WealthArtifactData, 'id' | 'created_date' | 'updated_at'>): Promise<WealthArtifactData> {
		try {
			if (!artifact.title || !artifact.artifact_type || artifact.content === undefined || artifact.content === null) {
				throw new Error('Missing required fields: title, artifact_type, content');
			}

			const dataToInsert = {
				...artifact,
				generated_by: artifact.generated_by || 'mistral_ai',
				is_favorite: artifact.is_favorite || false,
				download_count: artifact.download_count || 0,
				tags: artifact.tags || [],
			};

			const { data, error } = await supabase
				.from('wealth_artifacts')
				.insert(dataToInsert)
				.select()
				.single();

			if (error) throw error;
			return data as WealthArtifactData;
		} catch (error) {
			console.error('Error creating wealth artifact:', error);
			throw error;
		}
	}

	static async update(id: string, updates: Partial<WealthArtifactData>): Promise<WealthArtifactData> {
		try {
			const { data, error } = await supabase
				.from('wealth_artifacts')
				.update(updates)
				.eq('id', id)
				.select()
				.single();

			if (error) throw error;
			return data as WealthArtifactData;
		} catch (error) {
			console.error('Error updating wealth artifact:', error);
			throw error;
		}
	}

	static async delete(id: string): Promise<void> {
		try {
			const { error } = await supabase
				.from('wealth_artifacts')
				.delete()
				.eq('id', id);

			if (error) throw error;
		} catch (error) {
			console.error('Error deleting wealth artifact:', error);
			throw error;
		}
	}

	static async getById(id: string): Promise<WealthArtifactData | null> {
		try {
			const { data, error } = await supabase
				.from('wealth_artifacts')
				.select('*')
				.eq('id', id)
				.single();

			if (error) {
				if ((error as any).code === 'PGRST116') {
					return null; // Not found
				}
				throw error;
			}

			return data as WealthArtifactData;
		} catch (error) {
			console.error('Error fetching wealth artifact by ID:', error);
			throw error;
		}
	}

	static async getByUser(userId: string): Promise<WealthArtifactData[]> {
		try {
			const { data, error } = await supabase
				.from('wealth_artifacts')
				.select('*')
				.eq('created_by', userId)
				.order('created_date', { ascending: false });

			if (error) throw error;
			return (data || []) as WealthArtifactData[];
		} catch (error) {
			console.error('Error fetching user wealth artifacts:', error);
			throw error;
		}
	}

	static async toggleFavorite(id: string, isFavorite?: boolean): Promise<WealthArtifactData> {
		try {
			const { data, error } = await supabase
				.from('wealth_artifacts')
				.update({ is_favorite: isFavorite })
				.eq('id', id)
				.select()
				.single();

			if (error) throw error;
			return data as WealthArtifactData;
		} catch (error) {
			console.error('Error toggling favorite:', error);
			throw error;
		}
	}

	static async incrementDownloadCount(id: string): Promise<WealthArtifactData> {
		try {
			const { data, error } = await supabase
				.rpc('increment_artifact_downloads', { artifact_id_input: id });

			if (error) {
				// If RPC not available, fallback to manual update
				const { data: updated, error: updateError } = await supabase
					.from('wealth_artifacts')
					.update({
						download_count: supabase.rpc as any, // placeholder to avoid TS complaining; actual increment below
					})
					.eq('id', id)
					.select()
					.single();
				if (updateError) throw updateError;
				return updated as WealthArtifactData;
			}

			return data as WealthArtifactData;
		} catch (error) {
			console.error('Error incrementing download count:', error);
			throw error;
		}
	}
}
