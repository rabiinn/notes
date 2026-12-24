import { ZxcvbnFactory } from "@zxcvbn-ts/core";
import * as zxcvbnCommonPackage from "@zxcvbn-ts/language-common";
import * as zxcvbnEnPackage from "@zxcvbn-ts/language-en";

const options = {
  translations: zxcvbnEnPackage.translations,
  graphs: zxcvbnCommonPackage.adjacencyGraphs,
  dictionary: {
    ...zxcvbnCommonPackage.dictionary,
    ...zxcvbnEnPackage.dictionary,
  },
};
const zxcvbn = new ZxcvbnFactory(options);

export const MIN_PASSWORD_SCORE = 3;

export function checkPasswordStrength(password: string, userInputs: string[] = []) {
  return zxcvbn.check(password, userInputs);
}
