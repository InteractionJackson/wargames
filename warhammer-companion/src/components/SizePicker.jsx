import { SIZES } from '../lib/army.js';
import { Card, ChoiceRow, TextField } from './ui.jsx';

export default function SizePicker({ size, customPoints, onChange }) {
  return (
    <>
      <Card as="fieldset">
        <legend className="sr-only">Army size</legend>
        {SIZES.map((s) => (
          <ChoiceRow
            key={s.id} name="size" checked={size === s.id} onChange={() => onChange({ size: s.id })} title={s.name}
            detail={s.houseRule ? 'House rule' : s.id === 'custom' ? 'Checks points only' : null}
            value={s.points?.toLocaleString('en-GB')}
          />
        ))}
      </Card>
      {size === 'custom' && (
        <div className="mt-4">
          <TextField
            label="Points limit" type="text" inputMode="numeric" value={customPoints || ''} maxLength={5}
            onChange={(e) => onChange({ customPoints: Number(e.target.value.replace(/\D/g, '')) })}
          />
        </div>
      )}
    </>
  );
}
