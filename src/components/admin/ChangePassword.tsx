import { useRef, useState } from 'react';
import { KeyRoundIcon, Loader2Icon } from 'lucide-react';
import { useContent } from '../../hooks/useContent';
import { changePassword } from '../../utils/api';

const input =
'mt-1.5 w-full rounded-md border border-slate-300 px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-slate-500 focus:ring-2 focus:ring-slate-500/15';

/** "Change password" button and its dialog, for whoever is signed in. */
export function ChangePassword({ className }: {className: string;}) {
  const { backend } = useContent();
  const dialog = useRef<HTMLDialogElement>(null);
  const [current, setCurrent] = useState('');
  const [fresh, setFresh] = useState('');
  const [repeat, setRepeat] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  const open = () => {
    setCurrent('');
    setFresh('');
    setRepeat('');
    setError('');
    setDone(false);
    dialog.current?.showModal();
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (fresh.length < 8) return setError('The new password must be at least 8 characters.');
    if (fresh !== repeat) return setError('The two new passwords do not match.');
    setBusy(true);
    setError('');
    try {
      await changePassword(backend, current, fresh);
      setDone(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not change the password.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <button type="button" onClick={open} className={className}>
        <KeyRoundIcon className="h-3.5 w-3.5" />
        Change password
      </button>
      <dialog
        ref={dialog}
        aria-labelledby="change-password-title"
        className="w-[min(26rem,calc(100vw-2rem))] rounded-xl p-0 text-slate-900 shadow-2xl backdrop:bg-slate-900/50">

        {done ?
        <div className="p-6">
            <h2 id="change-password-title" className="text-lg font-semibold">Password changed</h2>
            <p className="mt-2 text-sm text-slate-600">Use the new password the next time you sign in.</p>
            <button
            type="button"
            onClick={() => dialog.current?.close()}
            className="mt-5 w-full rounded-md bg-slate-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-slate-700">

              Done
            </button>
          </div> :

        <form onSubmit={submit} className="p-6">
            <h2 id="change-password-title" className="text-lg font-semibold">Change password</h2>
            <label className="mt-5 block text-sm font-medium text-slate-700">
              Current password
              <input type="password" required autoComplete="current-password" value={current} onChange={(e) => setCurrent(e.target.value)} className={input} />
            </label>
            <label className="mt-4 block text-sm font-medium text-slate-700">
              New password <span className="font-normal text-slate-400">(8+ characters)</span>
              <input type="password" required minLength={8} autoComplete="new-password" value={fresh} onChange={(e) => setFresh(e.target.value)} className={input} />
            </label>
            <label className="mt-4 block text-sm font-medium text-slate-700">
              Repeat new password
              <input type="password" required autoComplete="new-password" value={repeat} onChange={(e) => setRepeat(e.target.value)} className={input} />
            </label>
            {error && <p role="alert" className="mt-4 text-sm text-red-600">{error}</p>}
            <div className="mt-6 flex gap-2">
              <button
              type="button"
              onClick={() => dialog.current?.close()}
              className="flex-1 rounded-md border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-600 hover:border-slate-400">

                Cancel
              </button>
              <button
              type="submit"
              disabled={busy}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-md bg-slate-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-slate-700 disabled:opacity-60">

                {busy && <Loader2Icon className="h-4 w-4 animate-spin" />}
                Save
              </button>
            </div>
          </form>
        }
      </dialog>
    </>);

}
