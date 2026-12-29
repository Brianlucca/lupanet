import { limparPdfs } from './pdfs';

const mockApagar = jest.fn();
let mockExiste = true;

jest.mock('expo-file-system', () => ({
  Paths: { cache: 'cache' },
  Directory: class {
    delete = mockApagar;
    get exists() {
      return mockExiste;
    }
  },
}));

beforeEach(() => mockApagar.mockReset());

test('apaga a pasta dos PDFs', () => {
  mockExiste = true;
  limparPdfs();
  expect(mockApagar).toHaveBeenCalledTimes(1);
});

test('não faz nada sem a pasta e não lança erro', () => {
  mockExiste = false;
  limparPdfs();
  expect(mockApagar).not.toHaveBeenCalled();
  mockExiste = true;
  mockApagar.mockImplementation(() => {
    throw new Error('falha');
  });
  expect(limparPdfs).not.toThrow();
});
