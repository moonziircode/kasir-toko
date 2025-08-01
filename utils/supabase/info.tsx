// Supabase project information
export const projectId = 'ischzrefshzeuxyrglyh';
export const supabaseUrl = 'https://ischzrefshzeuxyrglyh.supabase.co';
export const publicAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlzY2h6cmVmc2h6ZXV4eXJnbHloIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTM4OTMzMTgsImV4cCI6MjA2OTQ2OTMxOH0.89d5F6AQPvTirjJzhtPykETes_Dm9sgn9_P8BT6BbVg';

// Connection test
export const testConnection = async () => {
  try {
    const response = await fetch(`${supabaseUrl}/rest/v1/`, {
      headers: {
        'apikey': publicAnonKey,
        'Authorization': `Bearer ${publicAnonKey}`
      }
    });
    
    return response.ok;
  } catch (error) {
    console.error('Connection test failed:', error);
    return false;
  }
};