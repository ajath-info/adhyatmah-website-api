import * as api from 'src/services';


const PENDING = 'pending-address';

const readPending = () => {
  try {
    return JSON.parse(sessionStorage.getItem(PENDING));
  } catch {
    return null;
  }
};

export const loadAddress = async (isAuthenticated) => {
  try {
    localStorage.removeItem('combo-saved-address'); // purani browser wali copy hata do
    const pending = readPending();
    if (!isAuthenticated) return pending;
    if (pending) {
      await api.updateProfile({ savedAddress: pending });
      sessionStorage.removeItem(PENDING);
      return pending;
    }
    const { data } = await api.getProfile();
    if (data?.savedAddress?.street) return data.savedAddress;
    // Abhi tak save nahi kiya: profile wala address dikha do
    if (!data?.address) return null;
    const { address, city, state, zip, country } = data;
    return { street: address, city, state, zip, country };
  } catch {
    return null;
  }
};

export const saveAddress = async (fields, isAuthenticated) => {
  const savedAddress = { type: 'Home', ...fields };
  try {
    if (isAuthenticated) await api.updateProfile({ savedAddress });
    else sessionStorage.setItem(PENDING, JSON.stringify(savedAddress));
  } catch {
    /* address save na ho to bhi booking chalti rahe */
  }
};