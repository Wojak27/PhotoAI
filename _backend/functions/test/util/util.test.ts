import { PAPER_TYPES } from "../../src/constants/constants_backend";
import { getBasePriceID, getMillisecondsFromTimeObject, getProjectPriceFromState, timeout } from "../../src/util/util";

describe('timeout', () => {
    jest.useFakeTimers();

    it('waits for the specified time', async () => {
        const promise = timeout(1000);
        jest.runAllTimers();
        await expect(promise).resolves.toBeUndefined();
    });
});

describe('getMillisecondsFromTimeObject', () => {
    it('converts time object to milliseconds', () => {
        expect(getMillisecondsFromTimeObject({ days: 1 })).toBe(24 * 60 * 60 * 1000);
        expect(getMillisecondsFromTimeObject({ hours: 1 })).toBe(60 * 60 * 1000);
        expect(getMillisecondsFromTimeObject({ minutes: 1 })).toBe(60 * 1000);
        expect(getMillisecondsFromTimeObject({ seconds: 1 })).toBe(1000);
    });
});

describe('getBasePriceID', () => {
    it('gets the base price ID based on the size', () => {
        expect(getBasePriceID("large")).toBe(PAPER_TYPES.PREMIUM.LARGE);
        expect(getBasePriceID("medium")).toBe(PAPER_TYPES.PREMIUM.MEDIUM);
        expect(getBasePriceID("small")).toBe(PAPER_TYPES.PREMIUM.SMALL);
    });
});

describe('getProjectPriceFromState', () => {
    // setup mock data
    const projectState = {}; // fill with your mock data
    const style_list_object = {}; // fill with your mock data
    const base_price_object = {}; // fill with your mock data
    const params = {}; // fill with your mock data

    it('calculates the project price based on the state', () => {
        const result = getProjectPriceFromState(projectState, style_list_object, base_price_object, params);
        // expect statements based on your expected result
    });
});
