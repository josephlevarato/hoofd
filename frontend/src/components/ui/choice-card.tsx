import {
  Field,
  FieldContent,
  FieldDescription,
  FieldLabel,
  FieldTitle,
} from "@/components/ui/field"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"

interface Choice {
    title: string
    value: string
    description: string
}

interface Props {
    id: string
    name: string
    value?: string
    onChange?: (g: string | undefined) => void
    onBlur?: () => void
    disabled?: boolean
    choices: Choice[]
}

export function RadioGroupChoiceCard({
    id,
    name,
    value,
    onBlur,
    onChange,
    disabled,
    choices
}: Props) {
  return (
    <RadioGroup
        id={id}
        name={name}
        value={value}
        onValueChange={onChange}
        onBlur={onBlur}
        disabled={disabled}
        className="max-w-sm"
    >
        {choices.map((c, i) => (
            <FieldLabel key={c.value} htmlFor={`choice-${i}`}>
                <Field orientation="horizontal">
                    <FieldContent>
                        <FieldTitle>
                            {c.title}
                        </FieldTitle>
                        <FieldDescription>
                            {c.description}
                        </FieldDescription>
                    </FieldContent>
                    <RadioGroupItem
                        value={c.value}
                        id={`${id}-choice-${i}`}
                    />
                </Field>
            </FieldLabel>
        ))}
    </RadioGroup>
  )
}
