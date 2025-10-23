import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
  background: {
    flex: 1,
    resizeMode: 'cover',
  },

  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
    position: 'relative',
  },

  actionsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginVertical: 16,
  },
  rememberMeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rememberMeToggle: {
    width: 48,
    height: 24,
    borderRadius: 12,
    padding: 4,
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 8,
  },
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
  },
  rememberMeText: {
    color: '#000000',
    cursor: 'pointer',
  },
  dateOfBirthContainer: {
    marginVertical: 16,
  },
  label: {
    color: '#086280',
    marginBottom: 8,
  },
  dateOfBirthInput: {
    borderWidth: 1,
    borderColor: '#0E42D2',
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  genderContainer: {
    marginVertical: 16,
  },
  genderOptions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  genderOption: {
    backgroundColor: '#F3F4F6',
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    flex: 1,
    alignItems: 'center',
    marginHorizontal: 4,
  },
  selectedGenderOption: {
    backgroundColor: '#23CAF1',
  },
  errorText: {
    color: 'red',
    marginTop: 8,
  },
});
