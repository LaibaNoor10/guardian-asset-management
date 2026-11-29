import api from "./api";

export const login = async (email, PassCode) => {
  const response = await api.post("/Auth/Login", {
    email,
    PassCode,
  });

  return response.data;
};

export const verifyPasscode = async (email, PassCode) => {
  const response = await api.post("/Auth/VerifyPasscode", {
    email,
    PassCode,
  });

  return response.data;
};

export const resendPasscode = async (email, PassCode) => {
  const response = await api.post("/Auth/ResendPasscode", {
    email,
    PassCode,
  });

  return response.data;
};

export const signUp = async (email, PassCode) => {
  const response = await api.post("/Auth/SignUp", {
    email,
    PassCode,
  });

  return response.data;
};

export const updateUsername = async (email, username) => {
  const response = await api.put("/Auth/UpdateUsername", null, {
    params: {
      email,
      username,
    },
  });

  return response.data;
};

export const logout = async () => {
  const response = await api.post("/Auth/Logout");

  return response.data;
};
