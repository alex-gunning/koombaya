import { Client } from "sshpk-agent";
import { getPrimaryIdentity } from "./User";

export type SignedMessage = {
  message: string;
  signatureBase64: string;
};

export const signMessage = (message: string) => new Promise<SignedMessage>((resolve, reject) => {
  const client = new Client();
  client.on("error", reject);

  getPrimaryIdentity().then((identity) => {
    client.sign(identity, Buffer.from(message), (signError: any, signature: any) => {
      if (signError) return reject(signError);

      resolve({
        message,
        signatureBase64: signature.toBuffer().toString("base64"),
      });
    })
  }).catch(reject);
});
