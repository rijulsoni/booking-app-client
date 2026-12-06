import api from "@/lib/api";
import { errorMessage, markSignedIn, markSignedOut } from "@/lib/auth";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

export type UserRole = "client" | "hotel_admin" | "super_admin";

export interface User {
  _id: string;
  name: string;
  email: string;
  role: UserRole;
  mobile_number?: string | null;
  bio?: string | null;
  profile_picture_url?: string | null;
  email_verified?: boolean;
  created_at?: string;
}

interface UserState {
  userInfo: User | null;
  status: "idle" | "loading" | "succeeded" | "failed";
  error: string | null;
}

const initialState: UserState = {
  userInfo: null,
  status: "idle",
  error: null,
};

export const isAdmin = (user: User | null | undefined) =>
  user?.role === "hotel_admin" || user?.role === "super_admin";

export const loginUser = createAsyncThunk<User, { email: string; password: string; remember_me?: boolean }, { rejectValue: string }>(
  "user/loginUser",
  async (credentials, { rejectWithValue }) => {
    try {
      const { data } = await api.post<{ user: User }>("/login", { user: credentials });
      markSignedIn();
      return data.user;
    } catch (error) {
      return rejectWithValue(errorMessage(error, "Failed to login"));
    }
  }
);

export const signupUser = createAsyncThunk<
  User,
  { name: string; email: string; password: string; password_confirmation?: string },
  { rejectValue: string }
>("user/signupUser", async (userData, { rejectWithValue }) => {
  try {
    const { data } = await api.post<User>("/users", { user: userData });
    return data;
  } catch (error) {
    return rejectWithValue(errorMessage(error, "Failed to sign up"));
  }
});

/** Revokes the token on the server (all devices), then forgets it here even if the call fails. */
export const signOut = createAsyncThunk("user/signOut", async (_, { dispatch }) => {
  try {
    await api.delete("/logout");
  } catch {
    // already invalid or offline: signing out locally is enough
  }
  dispatch(userSlice.actions.logoutUser());
});

export const fetchUser = createAsyncThunk<User, void, { rejectValue: string }>(
  "user/fetchUser",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await api.get<User>("/profile");
      return data;
    } catch (error) {
      return rejectWithValue(errorMessage(error, "Failed to fetch user"));
    }
  }
);

export const editUserProfile = createAsyncThunk<
  User,
  Partial<User> & { id: string },
  { rejectValue: string }
>("user/editUserProfile", async ({ id, ...updates }, { rejectWithValue }) => {
  try {
    const { data } = await api.put<{ user: User }>(`/users/${id}`, { user: updates });
    return data.user;
  } catch (error) {
    return rejectWithValue(errorMessage(error, "Failed to update profile"));
  }
});

export const updateProfileImage = createAsyncThunk<User, FormData, { rejectValue: string }>(
  "user/updateProfileImage",
  async (formData, { rejectWithValue }) => {
    try {
      const { data } = await api.patch<{ user: User }>("/users/update_avatar", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return data.user;
    } catch (error) {
      return rejectWithValue(errorMessage(error, "Failed to update profile image"));
    }
  }
);

const userSlice = createSlice({
  name: "user",
  initialState,
  reducers: {
    logoutUser(state) {
      state.userInfo = null;
      state.error = null;
      state.status = "idle";
      markSignedOut();
    },
    resetError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // Every thunk that resolves to a User shares the same loading/success/failure handling.
    for (const thunk of [loginUser, fetchUser, editUserProfile, updateProfileImage]) {
      builder
        .addCase(thunk.pending, (state) => {
          state.status = "loading";
          state.error = null;
        })
        .addCase(thunk.fulfilled, (state, action) => {
          state.status = "succeeded";
          state.userInfo = action.payload;
        })
        .addCase(thunk.rejected, (state, action) => {
          state.status = "failed";
          state.error = action.payload ?? "Something went wrong";
        });
    }

    // Signing up does not log the user in; they are sent to the sign-in page.
    builder
      .addCase(signupUser.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(signupUser.fulfilled, (state) => {
        state.status = "idle";
      })
      .addCase(signupUser.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload ?? "Something went wrong";
      });
  },
});

export const { logoutUser, resetError } = userSlice.actions;
export default userSlice.reducer;
