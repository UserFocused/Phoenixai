export enum ErrorType {
  AUTH = 'AUTH',
  QUOTA = 'QUOTA',
  PAYMENT = 'PAYMENT',
  SERVER = 'SERVER',
  VALIDATION = 'VALIDATION',
  UNKNOWN = 'UNKNOWN'
}

export interface AppError extends Error {
  type: ErrorType
  context?: Record<string, any>
  statusCode?: number
  userMessage?: string
}

export function createError(
  message: string,
  type: ErrorType = ErrorType.UNKNOWN,
  context?: Record<string, any>,
  statusCode?: number
): AppError {
  const error = new Error(message) as AppError
  error.type = type
  error.context = context
  error.statusCode = statusCode
  error.userMessage = getUserFriendlyMessage(type, message)
  return error
}

export function handleError(error: any): AppError {
  if (error.type && Object.values(ErrorType).includes(error.type)) {
    return error as AppError
  }
  
  // Handle PostgrestError
  if (error.code && typeof error.code === 'string' && error.message) {
    if (error.code.startsWith('22')) {
      return createError(error.message, ErrorType.VALIDATION, { originalError: error }, 400)
    }
    if (error.code.startsWith('23')) {
      return createError(error.message, ErrorType.VALIDATION, { originalError: error }, 400)
    }
    if (error.code.startsWith('28')) {
      return createError(error.message, ErrorType.AUTH, { originalError: error }, 403)
    }
    return createError(error.message, ErrorType.SERVER, { originalError: error }, 500)
  }
  
  // Handle AuthError
  if (error.status && error.message) {
    return createError(error.message, ErrorType.AUTH, { originalError: error }, error.status)
  }
  
  // Handle network errors
  if (error.message && error.message.includes('network')) {
    return createError('Network error: Please check your connection', ErrorType.SERVER, { originalError: error }, 503)
  }
  
  return createError(
    error.message || 'An unknown error occurred',
    ErrorType.UNKNOWN,
    { originalError: error },
    500
  )
}

function getUserFriendlyMessage(type: ErrorType, _originalMessage: string): string {
  switch (type) {
    case ErrorType.AUTH:
      return 'Authentication error: Please sign in again'
    case ErrorType.QUOTA:
      return 'You have reached your daily limit. Please upgrade your plan or try again tomorrow.'
    case ErrorType.PAYMENT:
      return 'Payment error: Please check your payment method'
    case ErrorType.VALIDATION:
      return 'Please check your input and try again'
    case ErrorType.SERVER:
      return 'Server error: We\'re working on it. Please try again later.'
    default:
      return 'Something went wrong. Please try again later.'
  }
}
