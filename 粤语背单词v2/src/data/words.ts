import { Word } from '../types';

export const DEFAULT_CANTONESE_WORDS: Word[] = [
  { id: '1', cantonese: '你好', jyutping: 'nei5 hou2', meaning: '你好 (Hello)' },
  { id: '2', cantonese: '多謝', jyutping: 'do1 ze6', meaning: '多谢 (Thank you - for gifts/favors)' },
  { id: '3', cantonese: '唔該', jyutping: 'm4 goi1', meaning: '唔该 (Thank you - for services / Please)' },
  { id: '4', cantonese: '早晨', jyutping: 'zou2 san4', meaning: '早晨 (Good morning)' },
  { id: '5', cantonese: '食飯', jyutping: 'sik6 faan6', meaning: '吃饭 (Eat rice / Have a meal)' },
  { id: '6', cantonese: '飲茶', jyutping: 'jam2 caa4', meaning: '饮茶 (Drink tea / Dim sum)' },
  { id: '7', cantonese: '鍾意', jyutping: 'zung1 ji3', meaning: '喜欢 (Like)' },
  { id: '8', cantonese: '開心', jyutping: 'hoi1 sam1', meaning: '开心 (Happy)' },
  { id: '9', cantonese: '靚仔', jyutping: 'leng3 zai2', meaning: '靓仔 (Handsome boy)' },
  { id: '10', cantonese: '靚女', jyutping: 'leng3 neoi5', meaning: '靓女 (Beautiful girl)' },
  { id: '11', cantonese: '幾多錢', jyutping: 'gei2 do1 cin2', meaning: '多少钱 (How much money)' },
  { id: '12', cantonese: '邊度', jyutping: 'bin1 dou6', meaning: '哪里 (Where)' },
  { id: '13', cantonese: '乜嘢', jyutping: 'mat1 je5', meaning: '什么 (What)' },
  { id: '14', cantonese: '係咪', jyutping: 'hai6 mai6', meaning: '是不是 (Is it / Are you)' },
  { id: '15', cantonese: '冇問題', jyutping: 'mou5 man6 tai4', meaning: '没问题 (No problem)' },
  { id: '16', cantonese: '唔知', jyutping: 'm4 zi1', meaning: '不知道 (Don\'t know)' },
  { id: '17', cantonese: '返屋企', jyutping: 'faan1 uk1 kei2', meaning: '回家 (Go home)' },
  { id: '18', cantonese: '返工', jyutping: 'faan1 gung1', meaning: '上班 (Go to work)' },
  { id: '19', cantonese: '放工', jyutping: 'fong3 gung1', meaning: '下班 (Finish work)' },
  { id: '20', cantonese: '睇戲', jyutping: 'tai2 hei3', meaning: '看电影 (Watch a movie)' },
  { id: '21', cantonese: '行街', jyutping: 'haang4 gaai1', meaning: '逛街 (Go shopping / Stroll)' },
  { id: '22', cantonese: '買嘢', jyutping: 'maai5 je5', meaning: '买东西 (Buy things)' },
  { id: '23', cantonese: '瞓覺', jyutping: 'fan3 gaau3', meaning: '睡觉 (Sleep)' },
  { id: '24', cantonese: '起身', jyutping: 'hei2 san1', meaning: '起床 (Get up)' },
  { id: '25', cantonese: '得唔得', jyutping: 'dak1 m4 dak1', meaning: '行不行 (Is it okay?)' },
  { id: '26', cantonese: '慢慢行', jyutping: 'maan6 maan6 haang4', meaning: '慢慢走 (Take care / Walk slowly)' },
  { id: '27', cantonese: '再見', jyutping: 'zoi3 gin3', meaning: '再见 (Goodbye)' },
  { id: '28', cantonese: '好攰', jyutping: 'hou2 gui6', meaning: '好累 (Very tired)' },
  { id: '29', cantonese: '肚餓', jyutping: 'tou5 ngo6', meaning: '肚子饿 (Hungry)' },
  { id: '30', cantonese: '口渴', jyutping: 'hau2 hot3', meaning: '口渴 (Thirsty)' },
];

const CUSTOM_WORDS_KEY = 'custom_cantonese_words';

export const getCustomWords = (): Word[] => {
  const stored = localStorage.getItem(CUSTOM_WORDS_KEY);
  return stored ? JSON.parse(stored) : [];
};

export const saveCustomWord = (word: Word) => {
  const words = getCustomWords();
  const updated = [...words, word];
  localStorage.setItem(CUSTOM_WORDS_KEY, JSON.stringify(updated));
};

export const saveCustomWords = (newWords: Word[]) => {
  const words = getCustomWords();
  const updated = [...words, ...newWords];
  localStorage.setItem(CUSTOM_WORDS_KEY, JSON.stringify(updated));
};

export const removeCustomWord = (id: string) => {
  const words = getCustomWords();
  const updated = words.filter(w => w.id !== id);
  localStorage.setItem(CUSTOM_WORDS_KEY, JSON.stringify(updated));
};

export const getAllWords = (): Word[] => {
  return [...DEFAULT_CANTONESE_WORDS, ...getCustomWords()];
};
