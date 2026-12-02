// ===== 入力チェックで使う関数 =====

// 引数として何を受け取っているのか？
// 受け取った引数でどのような処理をしているのか？
// 戻り値はあるか？

function showError(input, error, message) {
  error.textContent = message;
  input.classList.add('is-error');
}

function clearError(input, error) {
  error.textContent = '';
  input.classList.remove('is-error');
}

// 正規表現
// ^\d{5}$　←先頭0を含めた半角の数字5桁
// ^[あ-ん]{3}$　←ひらがな3文字
const str = '01234';
const pattern = /^[1-9]\d{4}$/; //←先頭0を除いて、10000〜99999の半角の整数に限定
const result=pattern.test(str);
console.log(result);

'あ'.repeat(100)