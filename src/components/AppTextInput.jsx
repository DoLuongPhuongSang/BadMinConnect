import { StyleSheet, Text, TextInput, TextStyle, View } from "react-native";
import React, { FC } from "react";
import { s, vs } from "react-native-size-matters";
import { AppColors } from "../styles/colors";

// Legacy component - use Input from @/src/components/common/Input instead

const AppTextInput = ({
	value,
	onChangeText,
	placeholder,
	keyboardType,
	secureTextEntry,
	style,
}) => {
	return (
		<TextInput
			value={value}
			onChangeText={onChangeText}
			placeholder={placeholder}
			keyboardType={keyboardType}
			secureTextEntry={secureTextEntry}
			style={[styles.textInput, style]}
		></TextInput>
	);
};

export default AppTextInput;

const styles = StyleSheet.create({
	textInput: {
		width: "100%",
		height: vs(45),
		borderWidth: 1,
		borderRadius: s(25),
		borderColor: AppColors.lightGray,
		paddingHorizontal: s(12),
		marginBottom: vs(10),
	},
});
