import { signMessage } from "../helpers/sign-message";

export type EnrolUser = {
  metadata: {
    publicKey: string;
    enrolDate: number; // Unix timestamp
  };
  signatureBase64: string;
};

export const enrolUser = async (publicKey: string) => {
  const metadata: EnrolUser["metadata"] = {
    publicKey,
    enrolDate: Math.floor(Date.now() / 1000)
  };
  return signMessage(JSON.stringify(metadata));
};
