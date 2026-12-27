import { ZxcvbnFactory } from "@zxcvbn-ts/core";
import * as common from "@zxcvbn-ts/language-common";
import * as english from "@zxcvbn-ts/language-en";

const options = {
  translations: english.translations,
  graphs: common.adjacencyGraphs,
  dictionary: {
    ...common.dictionary,
    ...english.dictionary,
  },
};

const zxcvbn = new ZxcvbnFactory(options);

export const MIN_PASSWORD_SCORE = 3;

export function checkPasswordStrength(password: string, userInputs: string[] = []) {
  return zxcvbn.check(password, userInputs);
}
