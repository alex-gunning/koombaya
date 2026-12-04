import { signMessage } from "../helpers/sign-message";
import { getPrimaryIdentity, stripSshPii } from "../helpers/user";

export type EnrolUser = {
  metadata: {
    publicKey: string;
    enrolDate: number; // Unix timestamp
    enrolledBy: string;
  };
  publicKeySsh: string;
  signatureBase64: string;
};

export const enrollUser = async (publicKey: string) => {
  const metadata: EnrolUser["metadata"] = {
    publicKey,
    enrolDate: Math.floor(Date.now() / 1000),
    enrolledBy: stripSshPii(await getPrimaryIdentity())
  };
  return signMessage(JSON.stringify(metadata));
};
