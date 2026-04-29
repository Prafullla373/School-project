import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { getSchoolSettingsPublic } from '../services/adminService';

/**
 * SchoolSettingsContext — Provides school branding globally.
 * All dashboards (student, teacher, parent, admin) read from this context
 * to display the correct school name, logo, and theme color.
 */
const SchoolSettingsContext = createContext({
  schoolName: 'City Pride School',
  tagline: 'Empowering Special Learners',
  schoolLogo: '',
  themeColor: '#2563eb',
  academicYear: '2025-2026',
  contactEmail: '',
  contactPhone: '',
  address: '',
  website: '',
  loading: true,
  refresh: () => {},
});

export function SchoolSettingsProvider({ children }) {
  const [settings, setSettings] = useState({
    schoolName: 'City Pride School',
    tagline: 'Empowering Special Learners',
    schoolLogo: '',
    themeColor: '#2563eb',
    academicYear: '2025-2026',
    contactEmail: '',
    contactPhone: '',
    address: '',
    website: '',
  });
  const [loading, setLoading] = useState(true);

  const fetchSettings = useCallback(async () => {
    try {
      const res = await getSchoolSettingsPublic();
      if (res?.data?.settings) {
        setSettings(res.data.settings);
      }
    } catch (e) {
      // Silently fail — use defaults
      console.warn('Could not load school settings:', e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  return (
    <SchoolSettingsContext.Provider value={{ ...settings, loading, refresh: fetchSettings }}>
      {children}
    </SchoolSettingsContext.Provider>
  );
}

export function useSchoolSettings() {
  return useContext(SchoolSettingsContext);
}

export default SchoolSettingsContext;
