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
