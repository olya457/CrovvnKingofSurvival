
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type Profile = {
  name: string;
  photoUri: string | null; 
};

export type ProfileContextValue = {
  profile: Profile;
  ready: boolean; 
  saveProfile: (patch: Partial<Profile>) => Promise<void>;
  clearProfile: () => Promise<void>;
};

const DEFAULT_PROFILE: Profile = { name: '', photoUri: null };

const KEY_NAME = '@ckos/profile/name';
const KEY_PHOTO = '@ckos/profile/photoUri';

const ProfileContext = createContext<ProfileContextValue>({
  profile: DEFAULT_PROFILE,
  ready: false,
  saveProfile: async () => {},
  clearProfile: async () => {},
});

export const ProfileProvider: React.FC<React.PropsWithChildren> = ({ children }) => {
  const [profile, setProfile] = useState<Profile>(DEFAULT_PROFILE);
  const [ready, setReady] = useState(false);

 
  useEffect(() => {
    (async () => {
      try {
        const [namePair, photoPair] = await AsyncStorage.multiGet([KEY_NAME, KEY_PHOTO]);

        const storedName = (namePair?.[1] ?? '').trim();
        const storedPhoto = (photoPair?.[1] ?? '').trim();

      
        setProfile({
          name: storedName,
          photoUri: storedPhoto.length > 0 ? storedPhoto : null,
        });
      } catch (e) {
       
        setProfile(DEFAULT_PROFILE);
      } finally {
        setReady(true);
      }
    })();
  }, []);

  const saveProfile = useCallback(async (patch: Partial<Profile>) => {
    setProfile(prev => {
      const next: Profile = {
        name: (patch.name ?? prev.name ?? '').trim(),
        photoUri:
          (patch.photoUri ?? prev.photoUri) && (patch.photoUri ?? prev.photoUri) !== ''
            ? (patch.photoUri ?? prev.photoUri)
            : null,
      };

      AsyncStorage.multiSet([
        [KEY_NAME, next.name],
        [KEY_PHOTO, next.photoUri ?? ''],
      ]).catch(() => {  });

      return next;
    });
  }, []);

  const clearProfile = useCallback(async () => {
    try {
      await AsyncStorage.multiRemove([KEY_NAME, KEY_PHOTO]);
    } finally {
      setProfile(DEFAULT_PROFILE);
    }
  }, []);

  return (
    <ProfileContext.Provider value={{ profile, ready, saveProfile, clearProfile }}>
      {children}
    </ProfileContext.Provider>
  );
};

export const useProfile = () => useContext(ProfileContext);
