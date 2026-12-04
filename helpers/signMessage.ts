import { Client } from "sshpk-agent";
import { getPrimaryIdentity, stripSshPii } from "./User";

export type SignedMessage = {
  message: any;
  publicKeySsh: string;
  signatureBase64: string;
};

export const signMessage = (message: any) => new Promise((resolve, reject) => {
  const client = new Client();
  client.on("error", reject);

  getPrimaryIdentity().then((identity) => {
    client.sign(identity, Buffer.from(message), (signError: any, signature: any) => {
      if (signError) throw signError

      resolve({
        message,
        publicKeySsh: stripSshPii(identity),
        signatureBase64: signature.toBuffer().toString("base64"),
      });
    })
  }).catch(reject);
});
