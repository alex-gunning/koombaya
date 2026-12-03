import { signMessage } from "../helpers/signMessage";

export type EnrolUser = {
  metadata: {
    publicKey: string;
    enrolDate: number; // Unix timestamp
  };
  publicKeySsh: string;
  signatureBase64: string;
};

export const enrollUser = (publicKey: string) => {
  const metadata: EnrolUser["metadata"] = {
    publicKey,
    enrolDate: Math.floor(Date.now() / 1000),
  };
  return signMessage(JSON.stringify(metadata));
};
