// ===== ToDo一覧 =====

// 最初に表示するデータ。PHP の段階では、データベースから取り出した結果にあたる（並べ替えも PHP の段階で扱う）
const todos = [
  { id: 1, title: 'A社MTG', due_date: '2026-11-01', memo: '新サービスの提案。資料は前日までに共有しておく。', is_done: true },
  { id: 2, title: '企画書の提出', due_date: '2026-11-04', memo: '来期の新規事業の企画書。営業部の数字を反映してから提出する。', is_done: false },
  { id: 3, title: '外注デザイナー検討', due_date: '2026-11-05', memo: '', is_done: true },
  { id: 4, title: 'B社アプリ基本設計', due_date: '2026-11-21', memo: '画面一覧と画面遷移図を作る。', is_done: false },
  { id: 5, title: 'B社アプリMTG', due_date: '2026-11-27', memo: '', is_done: false },
];

const todoList = document.querySelector('#todo-list');
const doneList = document.querySelector('#done-list');
const todoHeading = document.querySelector('#todo-heading');
const doneHeading = document.querySelector('#done-heading');

// 2026-11-20 → 2026/11/20
function formatDate(dateString) {
  return dateString.replaceAll('-', '/');
}

function isOverdue(dateString) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  // 時刻を付けないと世界標準時の0時として扱われるため、日本時間の0時を指定する
  const dueDate = new Date(dateString + 'T00:00:00');
  return dueDate < today;
}

function updateCounts() {
  todoHeading.textContent = `未完了（${todoList.children.length}件）`;
  doneHeading.textContent = `完了（${doneList.children.length}件）`;
}

// 入力された文字を、そのまま innerHTML に入れている。文字が HTML として解釈される問題（XSS）は、PHP の段階で htmlspecialchars() を使って対策する
// 期限切れの赤い表示は、完了した行では CSS で打ち消している
function createTodoItem(id, title, dueDate, memo) {
  const item = document.createElement('li');
  item.classList.add('todo-card');
  item.dataset.id = id;

  item.innerHTML = `
    <label class="todo-check">
      <input class="checkbox" type="checkbox">
      <span class="visually-hidden">完了</span>
    </label>
    <div class="todo-body">
      <span class="todo-title">${title}</span>
      <span class="todo-memo">${memo}</span>
      <span class="todo-due ${isOverdue(dueDate) ? 'is-overdue' : ''}">期限：<time datetime="${dueDate}">${formatDate(dueDate)}</time></span>
    </div>
    <button class="delete-button" type="button" aria-label="削除">
      <i class="fa-regular fa-trash-can" aria-hidden="true"></i>
    </button>
  `;

  // 削除ボタンをクリックしたら
  const deleteBtn = item.querySelector('.delete-button');//今作っている行(li)の中から選びたい
  console.log(deleteBtn);
  deleteBtn.addEventListener('click', () => {

    // Todoが消える(要素を削除)
    item.remove();//removeなのでDOMツリーから削除されただけで配列からは削除されていない

    // 件数が更新される
    updateCounts();
  });

  // 完了・未完了の切り替え ↓この方法はデータ数が増えた時効率が悪い
  /*
  const checkbox = item.querySelector('.checkbox');
  checkbox.addEventListener('change', (event) => {
    setTodoDone(item,event.target.checked);
  });
*/

  return item;
}

// 完了・未完了の切り替え → 親要素でまとめてイベントを受け取る方法に書き換える
todoList.addEventListener('change', (event) => {
  // console.log(event.target.closest('.todo-card'));
  if (event.target.type !== 'checkbox') {
    return;//↑ ← チェックボックスにチェックがなければ処理終了
  }
  setTodoDone(event.target.closest('.todo-card'), event.target.checked);
});

/*
handleTodoCheckbox(todoList);
handleTodoCheckbox(doneList);

function handleTodoCheckbox(list) {
  list.addEventListener('change', (event) => {
    if (event.target.type !== 'checkbox') {
      return;
    }
    setTodoDone(event.target.closest('.todo-card'), event.target.checked);
  });
}
  */

// 行を完了・未完了のどちらかのリストに入れる
function setTodoDone(item, isDone) {
  item.querySelector('.checkbox').checked = isDone;

  if (isDone) {
    item.classList.add('is-done');
    doneList.append(item);
  } else {
    item.classList.remove('is-done');
    todoList.append(item);
  }

  updateCounts();
}

// ===== 初期表示 =====

todos.forEach((todo) => {
  const item = createTodoItem(todo.id, todo.title, todo.due_date, todo.memo);
  setTodoDone(item, todo.is_done);
});

// タスクを追加
let nextId = Math.max(...todos.map((todo) => todo.id)) + 1; // 既存Todoの最大番号に1を足して、次の番号を用意する

const addOpenButton = document.querySelector('#add-open'); // モーダルを開く＋ボタンを取得する
const addCloseButton = document.querySelector('#add-close'); // モーダルを閉じるボタンを取得する
const addModal = document.querySelector('#add-modal'); // 追加用モーダルを取得する
const addForm = document.querySelector('#add-form'); // 入力フォームを取得する
const addTitle = document.querySelector('#add-title'); // タイトル欄を取得する
const addDueDate = document.querySelector('#add-due-date'); // 期日欄を取得する
const addMemo = document.querySelector('#add-memo'); // メモ欄を取得する
const addTitleError = document.querySelector('#add-title-error'); // タイトルのエラー表示欄を取得する
const addDueDateError = document.querySelector('#add-due-date-error'); // 期日のエラー表示欄を取得する
const addMemoError = document.querySelector('#add-memo-error'); // メモのエラー表示欄を取得する

addOpenButton.addEventListener('click', () => { // ＋ボタンが押されたときの処理を登録する
  addForm.reset(); // 前回入力した値を消す
  clearError(addTitle, addTitleError); // タイトルのエラー表示を消す
  clearError(addDueDate, addDueDateError); // 期日のエラー表示を消す
  clearError(addMemo, addMemoError); // メモのエラー表示を消す
  addModal.showModal(); // モーダルを開く
});

addCloseButton.addEventListener('click', () => { // 閉じるボタンが押されたときの処理を登録する
  addModal.close(); // モーダルを閉じる
});

addForm.addEventListener('submit', (event) => { // フォームが送信されたときの処理を登録する
  event.preventDefault(); // 送信によるページ移動を止める

  const title = addTitle.value.trim(); // タイトルを取得し、前後の空白を取り除く
  const dueDate = addDueDate.value; // 期日を取得する
  const memo = addMemo.value.trim(); // メモを取得し、前後の空白を取り除く
  let hasError = false; // 入力エラーがあるかどうかを記録する

  if (title === '') { // タイトルが空欄か調べる
    showError(addTitle, addTitleError, 'タイトルを入力してください。'); // タイトルのエラーを表示する
    hasError = true; // エラーがあることを記録する
  } else { // タイトルが入力されている場合
    clearError(addTitle, addTitleError); // タイトルのエラーを消す
  }

  if (dueDate === '') { // 期日が空欄か調べる
    showError(addDueDate, addDueDateError, '期日を選択してください。'); // 期日のエラーを表示する
    hasError = true; // エラーがあることを記録する
  } else { // 期日が入力されている場合
    clearError(addDueDate, addDueDateError); // 期日のエラーを消す
  }

  if (hasError) { // どちらかの入力にエラーがある場合
    return; // ここで処理を終える
  }

  const item = createTodoItem(nextId, title, dueDate, memo); // 入力値を使ってTodoのli要素を作る
  setTodoDone(item, false); // 作ったTodoを未完了リストに追加する
  nextId += 1; // 次に使う番号を1つ増やす
  addModal.close(); // モーダルを閉じる
});

/*
追加した行のゴミ箱マークは押しても反応しない
const deleteBtn=document.querySelectorAll('.delete-button');
console.log(deleteBtn);
deleteBtn.forEach((btn)=>{
  btn.addEventListener('click',()=>{
    console.log(`ID${btn.parentElement.dataset.id}の削除ボタンがクリックされました`);
  })
});
*/