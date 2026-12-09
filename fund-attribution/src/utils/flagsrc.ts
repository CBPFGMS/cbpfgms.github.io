import type { List } from "./makelists";
import { flags60 } from "../assets/flags60";
import { flagsCDNList } from "../assets/flagscdnlist";
import { simpleWarn } from "./warninvalid";

type GetFlagSrcProps = {
	donor: number;
	lists: List;
};

function getFlagSrc({ donor, lists }: GetFlagSrcProps): {
	flagSrc: string;
} {
	if (!lists.donorISO2Codes[donor]) {
		simpleWarn(
			`No donor code found for ID ${donor}. Returning empty flag source.`,
		);
		return { flagSrc: "" };
	}
	const donorIsoCode = lists.donorISO2Codes[donor]!.toLowerCase();

	const missingFlag =
		donorIsoCode && flagsCDNList[donorIsoCode] ? false : true;

	//We have special donor codes, those are in the flags60 file.
	if (missingFlag) {
		return { flagSrc: flags60[donorIsoCode] ? flags60[donorIsoCode] : "" };
	}

	const flagSrc =
		donor === 200
			? "https://flagcdn.com/gb-sct.svg" //Hardcoded: in flagsCDN Scotland is gb-sct, not gb-sc
			: `https://flagcdn.com/${donorIsoCode}.svg`;

	return { flagSrc };
}

export default getFlagSrc;
