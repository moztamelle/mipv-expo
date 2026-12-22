import { calcSize } from '@/utils/normalize';
import { colors, FONT } from '@/constants/theme';
import { useField } from 'formik';
import React, { type ReactNode, useEffect, useState } from 'react';
import { Pressable, TextInput, type TextInputProps, View } from 'react-native';
import Icon, { type IconName } from './Icon';
import Sheet from './Sheet';
import Txt from './Txt';

interface Base {
  name: string;
  label: string;
  hint?: string;
}

export function Wrapper({ label, hint, error, children }: { label?: string; hint?: string; error?: string; children: ReactNode }) {
  return (
    <View className="gap-[6pxh]">
      {label && <Txt variant="label">{label}</Txt>}
      {children}
      {error ? (
        <Txt className="text-danger" variant="small" accessibilityRole="alert">{error}</Txt>
      ) : hint ? (
        <Txt variant="small">{hint}</Txt>
      ) : null}
    </View>
  );
}

const box = (error: boolean, focused = false) => ({
  borderWidth: focused || error ? 1.5 : 1,
  borderColor: error ? colors.danger : focused ? colors['primary-hover'] : colors.field,
  borderRadius: calcSize(15, 'w'),
  backgroundColor: colors.white,
  minHeight: calcSize(52, 'h'),
});

const inputStyle = { flex: 1, minWidth: 0, paddingHorizontal: calcSize(14, 'w'), paddingVertical: calcSize(12, 'h'), fontFamily: FONT[400], fontSize: calcSize(16, 'w'), color: colors.ink, outlineStyle: 'none' } as object;

export function TextBox({ error, secure, icon, multiline, style, ...rest }: TextInputProps & { error?: boolean; secure?: boolean; icon?: IconName }) {
  const [focused, setFocused] = useState(false);
  const [visible, setVisible] = useState(false);
  return (
    <View className="flex-row items-center" style={[box(!!error, focused), focused && !error && { borderColor: colors.primary }]}>
      {icon && <View className="pl-[14pxw]"><Icon name={icon} size={calcSize(20, 'w')} color={focused ? colors.primary : colors.muted} /></View>}
      <TextInput
        placeholderTextColor="#6b7189"
        {...rest}
        multiline={multiline}
        secureTextEntry={secure && !visible}
        onFocus={() => setFocused(true)}
        onBlur={(e) => {
          setFocused(false);
          rest.onBlur?.(e);
        }}
        style={[inputStyle, multiline && { minHeight: calcSize(120, 'h'), textAlignVertical: 'top' }, style]}
      />
      {secure && (
        <Pressable accessibilityRole="button" accessibilityLabel={visible ? 'Esconder palavra-passe' : 'Mostrar palavra-passe'} onPress={() => setVisible(!visible)} className="h-[48pxw] w-[48pxw] items-center justify-center">
          <Icon name={visible ? 'eyeOff' : 'eye'} color={colors.muted} />
        </Pressable>
      )}
    </View>
  );
}

const useError = (name: string) => {
  const [field, meta, helpers] = useField<string | null>(name);
  return { value: field.value ?? '', error: meta.touched ? meta.error : undefined, ...helpers };
};

export function Field({ name, label, hint, ...rest }: Base & TextInputProps & { secure?: boolean; icon?: IconName }) {
  const f = useError(name);
  return (
    <Wrapper label={label} hint={hint} error={f.error}>
      <TextBox accessibilityLabel={label} value={f.value} onChangeText={(v) => void f.setValue(v)} onBlur={() => void f.setTouched(true)} error={!!f.error} {...rest} />
    </Wrapper>
  );
}

const digitsToDate = (d: string) => [d.slice(0, 2), d.slice(2, 4), d.slice(4)].filter(Boolean).join('/');
const toText = (iso: string) => (/^\d{4}-\d{2}-\d{2}$/.test(iso) ? iso.split('-').reverse().join('/') : iso);

/** Data escrita com os números (31/12/1990): mais rápido do que percorrer um calendário até ao ano de nascimento. */
export function DateField({ name, label, hint = 'Dia/mês/ano. Ex.: 31/12/1990', icon }: Base & { icon?: IconName }) {
  const f = useError(name);
  const [text, setText] = useState(toText(f.value));
  useEffect(() => {
    // O valor mudou de fora (dados carregados)
    if (/^\d{4}-/.test(f.value)) setText(toText(f.value));
  }, [f.value]);
  const change = (raw: string) => {
    const d = raw.replace(/\D/g, '').slice(0, 8);
    const next = digitsToDate(d);
    setText(next);
    void f.setValue(d.length === 8 ? `${d.slice(4)}-${d.slice(2, 4)}-${d.slice(0, 2)}` : next);
  };
  return (
    <Wrapper label={label} hint={hint} error={f.error}>
      <TextBox icon={icon} accessibilityLabel={label} value={text} onChangeText={change} onBlur={() => void f.setTouched(true)} error={!!f.error} keyboardType="number-pad" placeholder="dd/mm/aaaa" maxLength={10} />
    </Wrapper>
  );
}

/** Data e hora de um evento, guardadas como 'AAAA-MM-DDTHH:mm'. Por completar, o valor não é uma data válida. */
export function DateTimeField({ name, label, hint }: Base) {
  const f = useError(name);
  const [dia = '', hora = ''] = f.value.split('T');
  const set = (d: string, h: string) => void f.setValue(d || h ? `${d}T${h}` : '');
  const changeDay = (raw: string) => {
    const d = raw.replace(/\D/g, '').slice(0, 8);
    set(d.length === 8 ? `${d.slice(4)}-${d.slice(2, 4)}-${d.slice(0, 2)}` : digitsToDate(d), hora);
  };
  const changeHour = (raw: string) => {
    const h = raw.replace(/\D/g, '').slice(0, 4);
    set(dia, h.length > 2 ? `${h.slice(0, 2)}:${h.slice(2)}` : h);
  };
  const common = { onBlur: () => void f.setTouched(true), error: !!f.error, keyboardType: 'number-pad' as const };
  return (
    <Wrapper label={label} hint={hint} error={f.error}>
      <View className="flex-row gap-[10pxw]">
        <View className="flex-1"><TextBox {...common} icon="calendar" accessibilityLabel={`${label}: data`} value={toText(dia)} onChangeText={changeDay} placeholder="dd/mm/aaaa" maxLength={10} /></View>
        <View className="w-[128pxw]"><TextBox {...common} icon="clock" accessibilityLabel={`${label}: hora`} value={hora} onChangeText={changeHour} placeholder="hh:mm" maxLength={5} /></View>
      </View>
    </Wrapper>
  );
}

interface Option {
  value: string;
  label: string;
}

/** Duas ou três opções à vista (ex.: sexo). */
export function Choice({ name, label, hint, options }: Base & { options: Option[] }) {
  const f = useError(name);
  return (
    <Wrapper label={label} hint={hint} error={f.error}>
      <View className="flex-row gap-[10pxw]" accessibilityRole="radiogroup">
        {options.map((o) => {
          const on = f.value === o.value;
          return (
            <Pressable
              key={o.value}
              accessibilityRole="radio"
              accessibilityState={{ checked: on }}
              onPress={() => void f.setValue(o.value)}
              style={[box(!!f.error), { flex: 1, alignItems: 'center', justifyContent: 'center' }, on && { backgroundColor: colors['primary-soft'], borderColor: colors.primary, borderWidth: 1.5 }]}
            >
              <Txt variant={on ? 'strong' : 'body'}>{o.label}</Txt>
            </Pressable>
          );
        })}
      </View>
    </Wrapper>
  );
}

/** Lista de opções que abre num painel. clearLabel: permite deixar vazio. */
export function SelectField({ name, label, hint, options, placeholder = 'Escolher…', clearLabel, icon }: Base & { options: Option[]; placeholder?: string; clearLabel?: string; icon?: IconName }) {
  const f = useError(name);
  const [open, setOpen] = useState(false);
  const chosen = options.find((o) => o.value === f.value);
  const pick = (value: string) => {
    void f.setValue(value);
    setOpen(false);
  };
  return (
    <Wrapper label={label} hint={hint} error={f.error}>
      <Pressable accessibilityRole="button" accessibilityLabel={`${label}: ${chosen?.label ?? 'por escolher'}`} onPress={() => setOpen(true)} style={[box(!!f.error), { flexDirection: 'row', alignItems: 'center', paddingHorizontal: calcSize(14, 'w'), gap: calcSize(14, 'w') }]}>
        {icon && <Icon name={icon} size={calcSize(20, 'w')} color={colors.muted} />}
        <Txt className="flex-1" style={{ color: chosen ? colors.ink : '#6b7189' }}>{chosen?.label ?? placeholder}</Txt>
        <Icon name="chevronDown" size={calcSize(20, 'w')} color={colors.muted} />
      </Pressable>
      {open && (
        <Sheet title={label} onClose={() => setOpen(false)}>
          {[...(clearLabel ? [{ value: '', label: clearLabel }] : []), ...options].map((o) => (
            <CheckRow key={o.value} radio label={o.label} checked={f.value === o.value} onPress={() => pick(o.value)} />
          ))}
        </Sheet>
      )}
    </Wrapper>
  );
}

/** Linha que se marca (checkbox) ou se escolhe (radio). */
export function CheckRow({ label, text, checked, onPress, radio, disabled }: { label: string; text?: string; checked: boolean; onPress: () => void; radio?: boolean; disabled?: boolean }) {
  return (
    <Pressable
      accessibilityRole={radio ? 'radio' : 'checkbox'}
      accessibilityState={{ checked, disabled }}
      disabled={disabled}
      onPress={onPress}
      style={[box(false), { flexDirection: 'row', alignItems: 'center', gap: calcSize(12, 'w'), padding: calcSize(14, 'w'), opacity: disabled ? 0.55 : 1 }, checked && { borderColor: colors.primary, backgroundColor: colors['primary-soft'] }]}
    >
      <View className="items-center justify-center w-[24pxw] h-[24pxw]" style={{ borderRadius: calcSize(radio ? 12 : 7, 'w'), borderWidth: 2, borderColor: checked ? colors.primary : colors.field, backgroundColor: checked ? colors.primary : colors.white }}>
        {checked && <Icon name="check" size={calcSize(15, 'w')} color={colors.white} />}
      </View>
      <View className="flex-1">
        <Txt variant={checked ? 'strong' : 'body'}>{label}</Txt>
        {text && <Txt variant="small">{text}</Txt>}
      </View>
    </Pressable>
  );
}

/** Erro de um campo sem caixa própria (ex.: aceitar a política). */
export const FieldError = ({ name }: { name: string }) => {
  const [, meta] = useField(name);
  return meta.touched && meta.error ? <Txt className="text-danger" variant="small">{meta.error}</Txt> : null;
};
