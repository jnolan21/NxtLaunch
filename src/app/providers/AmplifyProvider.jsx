// src/app/providers/AmplifyProvider.jsx
"use client";

import { Amplify, Storage } from "aws-amplify";
import awsExports from "../../config/amplifyConfig.js";
import { useEffect } from "react";

function AmplifyProvider({ children }) {
  useEffect(() => {
    // Configure Amplify with only S3 settings
    Amplify.configure(awsExports);
  }, []);

  return <>{children}</>;
}

export default AmplifyProvider;
