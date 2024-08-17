export const getCurrencySymbol = (currencyCode: string) => {
    switch (currencyCode) {
        case 'SEK':
        case 'NOK':
        case 'DKK':
            return 'kr';
        case 'EUR':
            return '€';
        case 'USD':
            return '$';
        // Add more cases as needed
        default:
            return currencyCode;
    }
};