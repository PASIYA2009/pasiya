export type AutoReactStatusOptions = {
    emojis?: string[];
    minDelayMs?: number;
    maxDelayMs?: number;
};
export declare const attachStatusAuto: (sock: any, config: {
    autoReadStatus?: boolean;
    autoReactStatus?: boolean | AutoReactStatusOptions;
    logger?: any;
}) => void;
