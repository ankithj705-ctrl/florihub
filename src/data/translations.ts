import { Language } from '../types/florihub';

export const GROWER_TEXT: Record<
  Language,
  {
    badge: string;
    title: string;
    subtitle: string;
    langToggleLabel: string;
    rateTitle: string;
    fixedRateLabel: string;
    katteRateLabel: string;
    advantageLabel: string;
    countdownTitle: string;
    countdownSub: string;
    hours: string;
    mins: string;
    secs: string;
    formTitle: string;
    formSub: string;
    volunteerToggleTitle: string;
    volunteerToggleDesc: string;
    volunteerNameLabel: string;
    volunteerNamePlaceholder: string;
    flowerLabel: string;
    unitLabel: string;
    conversionHint: string;
    qtyLabel: string;
    villageLabel: string;
    slotLabel: string;
    growerNameLabel: string;
    growerNamePlaceholder: string;
    phoneLabel: string;
    estimatedPayout: string;
    zeroCommissionNote: string;
    submitBtn: string;
    successTitle: string;
    successBody: string;
    recentTitle: string;
    recentEmpty: string;
    loggedByBadge: string;
    perLabel: string;
    extraLabel: string;
  }
> = {
  en: {
    badge: 'Grower Portal • Mobile-First',
    title: 'Morning Harvest Pledge',
    subtitle: 'Lock today’s fixed rate before auto pickup. Zero hidden commission.',
    langToggleLabel: 'ಕನ್ನಡದಲ್ಲಿ ನೋಡಿ',
    rateTitle: 'Today’s Fixed Rate vs Local Katte',
    fixedRateLabel: 'FloriHub Fixed',
    katteRateLabel: 'Est. Katte Rate',
    advantageLabel: 'Better',
    countdownTitle: 'Morning Freshness & Dispatch Cutoff',
    countdownSub: 'Pledge before the 6:00 AM Car Street market dispatch window closes',
    hours: 'HRS',
    mins: 'MIN',
    secs: 'SEC',
    formTitle: 'Pledge Morning Harvest',
    formSub: 'Large tap targets built for quick early-morning entry',
    volunteerToggleTitle: 'Log on Behalf of Grower',
    volunteerToggleDesc: 'Enable if an SHG lead, neighbour, or student volunteer is entering this pledge',
    volunteerNameLabel: 'Volunteer / SHG Helper Name',
    volunteerNamePlaceholder: 'e.g., Ananya Bhat (SCEM Spark)',
    flowerLabel: '1. Select Flower Type',
    unitLabel: '2. Select Unit',
    conversionHint: 'Local conversion: 4 Chendu = 1 Atte (Mallige & Jajji jasmine)',
    qtyLabel: '3. Quantity',
    villageLabel: '4. Pickup Village',
    slotLabel: '5. Auto Pickup Slot',
    growerNameLabel: '6. Grower Name',
    growerNamePlaceholder: 'e.g., Padma Poojary',
    phoneLabel: 'Phone (Optional)',
    estimatedPayout: 'Guaranteed Morning Payout',
    zeroCommissionNote: '₹0 hidden commission • Direct UPI / SHG payout',
    submitBtn: 'Confirm Morning Harvest Pledge',
    successTitle: 'Harvest Pledge Confirmed!',
    successBody: 'Your batch has been added to today’s auto-rickshaw pool and weekly settlement ledger.',
    recentTitle: 'Today’s Pooled Pledges',
    recentEmpty: 'No pledges yet. Use the form to add your morning harvest.',
    loggedByBadge: 'Logged by Volunteer',
    perLabel: 'per',
    extraLabel: 'more than katte',
  },
  kn: {
    badge: 'ಬೆಳೆಗಾರರ ಪೋರ್ಟಲ್ • ಮೊಬೈಲ್ ಸ್ನೇಹಿ',
    title: 'ಬೆಳಗಿನ ಕೊಯ್ಲು ನೋಂದಣಿ',
    subtitle: 'ಆಟೋ ಪಿಕ್‌ಅಪ್‌ಗೂ ಮುನ್ನ ಇಂದಿನ ನಿಗದಿತ ದರವನ್ನು ಖಚಿತಪಡಿಸಿಕೊಳ್ಳಿ. ಶೂನ್ಯ ಕಮಿಷನ್.',
    langToggleLabel: 'View in English',
    rateTitle: 'ಇಂದಿನ ನಿಗದಿತ ದರ vs ಸ್ಥಳೀಯ ಕಟ್ಟೆ ದರ',
    fixedRateLabel: 'FloriHub ನಿಗದಿತ ದರ',
    katteRateLabel: 'ಅಂದಾಜು ಕಟ್ಟೆ ದರ',
    advantageLabel: 'ಹೆಚ್ಚು',
    countdownTitle: 'ಬೆಳಗಿನ ತಾಜಾತನ ಮತ್ತು ರವಾನೆ ಸಮಯ',
    countdownSub: 'ಬೆಳಿಗ್ಗೆ 6:00 ಗಂಟೆಯ ಕಾರ್ ಸ್ಟ್ರೀಟ್ ಮಾರುಕಟ್ಟೆ ರವಾನೆಗೂ ಮುನ್ನ ನೋಂದಾಯಿಸಿ',
    hours: 'ಗಂಟೆ',
    mins: 'ನಿಮಿಷ',
    secs: 'ಸೆಕೆಂಡ್',
    formTitle: 'ಬೆಳಗಿನ ಕೊಯ್ಲು ನೋಂದಾಯಿಸಿ',
    formSub: 'ಬೆಳಗಿನ ಅವಸರದಲ್ಲಿ ಸುಲಭವಾಗಿ ಬಳಸಲು ದೊಡ್ಡ ಬಟನ್‌ಗಳು',
    volunteerToggleTitle: 'ಬೆಳೆಗಾರರ ಪರವಾಗಿ ದಾಖಲಿಸಿ (ಸ್ವಯಂಸೇವಕರು)',
    volunteerToggleDesc: 'SHG ಪ್ರತಿನಿಧಿ, ನೆರೆಯವರು ಅಥವಾ ವಿದ್ಯಾರ್ಥಿ ಸ್ವಯಂಸೇವಕರು ನಮೂದಿಸುತ್ತಿದ್ದರೆ ಆನ್ ಮಾಡಿ',
    volunteerNameLabel: 'ಸ್ವಯಂಸೇವಕರ / SHG ಸಹಾಯಕರ ಹೆಸರು',
    volunteerNamePlaceholder: 'ಉದಾ: ಅನನ್ಯ ಭಟ್ (SCEM Spark)',
    flowerLabel: '1. ಹೂವಿನ ವಿಧವನ್ನು ಆರಿಸಿ',
    unitLabel: '2. ಅಳತೆಯನ್ನು ಆರಿಸಿ',
    conversionHint: 'ಸ್ಥಳೀಯ ಲೆಕ್ಕ: 4 ಚೆಂಡು = 1 ಅಟ್ಟೆ (ಮಲ್ಲಿಗೆ ಮತ್ತು ಜಾಜಿ)',
    qtyLabel: '3. ಪ್ರಮಾಣ',
    villageLabel: '4. ಪಿಕ್‌ಅಪ್ ಗ್ರಾಮ',
    slotLabel: '5. ಆಟೋ ಪಿಕ್‌ಅಪ್ ಸಮಯ',
    growerNameLabel: '6. ಬೆಳೆಗಾರರ ಹೆಸರು',
    growerNamePlaceholder: 'ಉದಾ: ಪದ್ಮಾ ಪೂಜಾರಿ',
    phoneLabel: 'ದೂರವಾಣಿ (ಐಚ್ಛಿಕ)',
    estimatedPayout: 'ಖಚಿತವಾದ ಬೆಳಗಿನ ಪಾವತಿ',
    zeroCommissionNote: '₹0 ಗುಪ್ತ ಕಮಿಷನ್ • ನೇರ UPI / SHG ಪಾವತಿ',
    submitBtn: 'ಬೆಳಗಿನ ಕೊಯ್ಲು ನೋಂದಣಿ ಖಚಿತಪಡಿಸಿ',
    successTitle: 'ಕೊಯ್ಲು ನೋಂದಣಿ ಯಶಸ್ವಿಯಾಗಿದೆ!',
    successBody: 'ನಿಮ್ಮ ಹೂವಿನ ಬ್ಯಾಚ್ ಇಂದಿನ ಆಟೋ ಪೂಲ್ ಮತ್ತು ವಾರದ ಪಾವತಿ ಪಟ್ಟಿಗೆ ಸೇರಿಕೊಂಡಿದೆ.',
    recentTitle: 'ಇಂದಿನ ನೋಂದಾಯಿತ ಹೂವಿನ ಪಟ್ಟಿ',
    recentEmpty: 'ಇನ್ನೂ ಯಾವುದೇ ನೋಂದಣಿ ಇಲ್ಲ. ನಿಮ್ಮ ಕೊಯ್ಲು ಸೇರಿಸಿ.',
    loggedByBadge: 'ಸ್ವಯಂಸೇವಕರಿಂದ ದಾಖಲು',
    perLabel: 'ಪ್ರತಿ',
    extraLabel: 'ಕಟ್ಟೆಗಿಂತ ಹೆಚ್ಚು',
  },
};
