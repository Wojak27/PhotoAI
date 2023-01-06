export function timeout(ms:number) {
    return new Promise(resolve => setTimeout(resolve, ms));
};

// Create a function that returns time in milliseconds given a number of days or number of
// hours or number of minutes or number of seconds with only one of them being defined
// Example of an input object:
// {"days":1} or {"hours":1} or {"minutes":1} or {"seconds":1}
//
// The function will return the number of milliseconds in the given time
// only one of the parameters can be defined
export function getMillisecondsFromTimeObject(timeObject: {days?:number, hours?:number, minutes?:number, seconds?:number}) {
    let milliseconds = 0;
    if (timeObject.days) {
        milliseconds += timeObject.days * 24 * 60 * 60 * 1000;
    }
    if (timeObject.hours) {
        milliseconds += timeObject.hours * 60 * 60 * 1000;
    }
    if (timeObject.minutes) {
        milliseconds += timeObject.minutes * 60 * 1000;
    }
    if (timeObject.seconds) {
        milliseconds += timeObject.seconds * 1000;
    }
    return milliseconds;
}

