import {
  parseCookNoteQrCode,
  validateConfirmPassword,
  validateEmail,
  validateName,
  validatePassword,
  validateRecipeForm,
} from '@/utils/validators';

describe('validators', () => {
  it('valide le nom, l email et le mot de passe', () => {
    expect(validateName('')).not.toBeNull();
    expect(validateName('A')).not.toBeNull();
    expect(validateName('Camille')).toBeNull();

    expect(validateEmail('invalide')).not.toBeNull();
    expect(validateEmail('camille@univ.fr')).toBeNull();

    expect(validatePassword('1234567')).not.toBeNull();
    expect(validatePassword('12345678')).toBeNull();

    expect(validateConfirmPassword('12345678', '87654321')).not.toBeNull();
    expect(validateConfirmPassword('12345678', '12345678')).toBeNull();
  });

  it('valide le formulaire de recette', () => {
    const invalidErrors = validateRecipeForm({
      title: 'A',
      durationMin: 0,
      servings: 0,
      ingredients: [{ name: '', quantity: -2, unit: 'g' }],
      steps: [''],
    });
    expect(invalidErrors.title).toBeDefined();
    expect(invalidErrors.durationMin).toBeDefined();
    expect(invalidErrors.servings).toBeDefined();
    expect(invalidErrors.ingredients).toBeDefined();
    expect(invalidErrors.steps).toBeDefined();

    const validErrors = validateRecipeForm({
      title: 'Pâtes pesto',
      durationMin: 15,
      servings: 2,
      ingredients: [{ name: 'Pâtes', quantity: 200, unit: 'g' }],
      steps: ['Cuire les pâtes.'],
    });
    expect(Object.keys(validErrors)).toHaveLength(0);
  });

  it('parse correctement les QR codes cooknote://recipe/{id}', () => {
    expect(parseCookNoteQrCode('cooknote://recipe/r-001')).toBe('r-001');
    expect(parseCookNoteQrCode('  cooknote://recipe/custom-42  ')).toBe(
      'custom-42',
    );
    expect(parseCookNoteQrCode('https://example.com')).toBeNull();
  });
});
