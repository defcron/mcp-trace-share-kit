import { processTrace } from './redact.mjs';
const input = document.querySelector('#input');
const output = document.querySelector('#output');
const status = document.querySelector('#status');
const download = document.querySelector('#download');
function resetOutput() {
  output.value = '';
  download.disabled = true;
  status.textContent = '';
}
input.addEventListener('input', resetOutput);
document.querySelector('#run').addEventListener('click', () => {
  resetOutput();
  try {
    const result = processTrace(input.value);
    output.value = result.text;
    download.disabled = false;
    status.textContent = result.count + ' matching values redacted. Inspect output before sharing.';
  } catch (error) { status.textContent = error.message; }
});
document.querySelector('#example').addEventListener('click', () => {
  input.value = JSON.stringify({jsonrpc:'2.0', method:'tools/call', params:{name:'lookup', headers:{Authorization:'Bearer example-token'}, arguments:{query:'sample'}}}, null, 2);
  resetOutput();
});
document.querySelector('#clear').addEventListener('click', () => { input.value = ''; resetOutput(); });
download.addEventListener('click', () => {
  const url = URL.createObjectURL(new Blob([output.value], {type:'application/json'}));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'redacted-trace.txt';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});
