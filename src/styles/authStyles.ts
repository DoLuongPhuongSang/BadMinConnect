import { StyleSheet, ViewStyle, TextStyle, ImageStyle } from 'react-native';

export const styles = StyleSheet.create({
  background: {
    flex: 1,
    resizeMode: 'cover',
  } as ImageStyle,

  logoContainer: {
    alignItems: "center",
    marginBottom: 5,
    marginTop: -20,   
    zIndex: 1,
  } as ViewStyle,

  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
    position: 'relative',
    marginTop: -10,
  } as ViewStyle,

  actionsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginVertical: 16,
  } as ViewStyle,

  rememberMeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  } as ViewStyle,

  rememberMeToggle: {
    width: 48,
    height: 24,
    borderRadius: 12,
    padding: 4,
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 8,
  } as ViewStyle,

  rememberMeToggleInner: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  } as ViewStyle,

  rememberMeText: {
    color: '#000000',
  } as TextStyle,

  headingCenter: {
    textAlign: 'center',
  },

  scrollContent: {
    flexGrow: 1,
    justifyContent: 'flex-start',
    minHeight: '100%',
    paddingHorizontal: 24,
    paddingTop: 50,
  } as ViewStyle,

  safeArea: {
    flex: 1,
    backgroundColor: "#fff",
  } as ViewStyle,

  registerLink: {
    fontSize: 14,
    color: "#FE814B",
  } as TextStyle,

  smallTextCenter: {
    textAlign: "center",
    marginTop: 14,
  } as TextStyle,


  errorText: {
    color: 'red',
    marginBottom: 8,
  },

  label: {
    marginBottom: 8,
  },

  genderContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 20,
  },

  genderOption: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  radioOuter: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#000',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 6,
  },

  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#000',
  },


  //Google
  dividerContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginVertical: 16,
  },

  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: "#000", // màu đen
    marginHorizontal: 8,
  },

  orText: {
  textAlign: "center",
  marginTop: 10,
  marginBottom: 4,
  color: "#6B7280",
},

googleButton: {
  flexDirection: "row",
  alignItems: "center",
  justifyContent: "center",
  backgroundColor: "#E4E4E4",
  paddingVertical: 12,
  borderRadius: 30,
  marginTop: 8,
  marginBottom: 8,
},

googleIcon: {
  width: 20,
  height: 20,
  marginRight: 8,
},

googleText: {
  color: "#000", // chữ đen để nổi bật trên nền xám
},
//eye
passwordContainer: {
  position: "relative",
  width: "100%",
},

eyeIcon: {
  position: "absolute",
  right: 12,
  top: 38, 
  padding: 6,
},

eyeIconImage: {
  width: 22,
  height: 22,
  tintColor: "#004528", 
},

});

// Hàm style động dựa vào rememberMe
export const rememberMeToggleBg = (isChecked: boolean): ViewStyle => ({
  backgroundColor: isChecked ? "#5F8F3C" : "#D1D5DB",
});

export const rememberMeInnerTransform = (isChecked: boolean): ViewStyle => ({
  transform: [{ translateX: isChecked ? 24 : 0 }],
});
