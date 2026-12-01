// He-style random weight: fanIn = is neuron mein kitne inputs aate hain
export const randomWeight = (fanIn) => (Math.random() * 2 - 1) * Math.sqrt(2 / fanIn);
