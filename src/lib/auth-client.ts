import { createAuthClient } from "better-auth/react";

import {
  jwtClient,
  inferAdditionalFields,
} from "better-auth/client/plugins";

export const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_BETTER_AUTH_URL,

  plugins: [
    inferAdditionalFields({
      user: {
        bloodGroup: {
          type: "string",
          required: true,
        },
        district: {
          type: "string",
          required: true,
        },
        upazila: {
          type: "string",
          required: true,
        },
        role: {
          type: "string",
          required: false,
          input: false,
        },
        status: {
          type: "string",
          required: false,
          input: false,
        },
      },
    }),

    jwtClient(),
  ],

  fetchOptions: {
    credentials: "include",
  },
});