// Level mapping between server values (Vietnamese) and display values
// Server always uses Vietnamese, but UI can be in any language

export const LEVEL_SERVER_VALUES = {
  BEGINNER: "Mới bắt đầu",
  INTERMEDIATE: "Trung bình",
  GOOD: "Khá",
  EXCELLENT: "Giỏi",
  PROFESSIONAL: "Chuyên nghiệp",
};

// Convert display value (from translation) to server value (Vietnamese)
export const levelToServer = (displayValue, t) => {
  const levelMap = {
    [t("groupList.levels.beginner")]: LEVEL_SERVER_VALUES.BEGINNER,
    [t("groupList.levels.intermediate")]: LEVEL_SERVER_VALUES.INTERMEDIATE,
    [t("groupList.levels.good")]: LEVEL_SERVER_VALUES.GOOD,
    [t("groupList.levels.excellent")]: LEVEL_SERVER_VALUES.EXCELLENT,
    [t("groupList.levels.professional")]: LEVEL_SERVER_VALUES.PROFESSIONAL,
  };

  return levelMap[displayValue] || displayValue;
};

// Convert server value (Vietnamese) to display value (based on current language)
export const levelToDisplay = (serverValue, t) => {
  const levelMap = {
    [LEVEL_SERVER_VALUES.BEGINNER]: t("groupList.levels.beginner"),
    [LEVEL_SERVER_VALUES.INTERMEDIATE]: t("groupList.levels.intermediate"),
    [LEVEL_SERVER_VALUES.GOOD]: t("groupList.levels.good"),
    [LEVEL_SERVER_VALUES.EXCELLENT]: t("groupList.levels.excellent"),
    [LEVEL_SERVER_VALUES.PROFESSIONAL]: t("groupList.levels.professional"),
  };

  return levelMap[serverValue] || serverValue;
};

// Get all level options for display (translated)
export const getLevelOptions = (t) => [
  t("groupList.levels.beginner"),
  t("groupList.levels.intermediate"),
  t("groupList.levels.good"),
  t("groupList.levels.excellent"),
  t("groupList.levels.professional"),
];
