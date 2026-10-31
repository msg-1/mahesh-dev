'use client'

import { Gamepad2, X } from 'lucide-react'
import { Modal } from '../ui/Modal'

const ROWS = [
  ['← →', 'D-pad or stick', 'Move through project cards'],
  ['↑ ↓', 'D-pad or stick', 'Move between rows and sections'],
  ['Enter', 'A', 'Open the selected item'],
  ['Esc', 'B', 'Go back or close an overlay'],
  ['Tab', '', 'Standard focus navigation'],
  ['/', '', 'Search'],
]

export default function ControlsDialog({ gamepad, onClose }: { gamepad: boolean; onClose: () => void }) {
  return (
    <Modal label="Controls" onClose={onClose} className="dialog-enter fixed top-[12vh] left-1/2 m-0 w-[min(34rem,calc(100vw-2rem))] -translate-x-1/2 rounded-2xl border border-line bg-ink-2 p-0 shadow-soft">
      <div className="p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="flex items-center gap-2.5 text-xl font-semibold">
            <Gamepad2 className="size-5 text-accent-soft" aria-hidden="true" />
            Controls
          </h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close controls">
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>
        <p className="mb-4 text-sm text-muted" data-testid="controller-status">
          {gamepad ? 'Controller connected.' : 'No controller detected. Connect one and press any button.'}
        </p>
        <table className="w-full text-left text-sm">
          <thead className="text-muted">
            <tr>
              <th scope="col" className="pb-2 font-medium">Keyboard</th>
              <th scope="col" className="pb-2 font-medium">Controller</th>
              <th scope="col" className="pb-2 font-medium">Action</th>
            </tr>
          </thead>
          <tbody>
            {ROWS.map(([key, pad, action]) => (
              <tr key={action} className="border-t border-line">
                <td className="py-2 pr-3 font-medium whitespace-nowrap">{key}</td>
                <td className="py-2 pr-3 whitespace-nowrap text-muted">{pad || 'None'}</td>
                <td className="py-2">{action}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Modal>
  )
}
