/**
 * Creates a URL for a given page name
 * @param pageName - The name of the page
 * @returns The URL for the page
 */
export function createPageUrl(pageName: string): string {
  // Convert page name to kebab-case for URL
  const urlPath = pageName
    .replace(/([A-Z])/g, '-$1')
    .toLowerCase()
    .replace(/^-/, '');
  
  return `/${urlPath}`;
}

/**
 * Gets the page name from a URL path
 * @param path - The URL path
 * @returns The page name
 */
export function getPageNameFromUrl(path: string): string {
  // Remove leading slash and convert kebab-case to PascalCase
  const pageName = path
    .replace(/^\//, '')
    .split('-')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join('');
  
  return pageName || 'Dashboard';
}
