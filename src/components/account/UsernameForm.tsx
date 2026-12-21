import { useRouter } from '@tanstack/react-router'
import { useState } from 'react'
import type { FormEvent } from 'react'
import {
  Button,
  FieldError,
  Form,
  Input,
  Label,
  Text,
  TextField,
} from 'react-aria-components'

import { usernameSchema } from '#/auth/account'
import { chooseUsername } from '#/auth/auth.functions'

/** Chooses the public name, or changes it if there is one. */
export function UsernameForm({ current }: { current: string | null }) {
  const router = useRouter()
  const [username, setUsername] = useState(current ?? '')
  const [problem, setProblem] = useState<string>()
  const [isSaving, setIsSaving] = useState(false)

  const save = async () => {
    const parsed = usernameSchema.safeParse(username)
    if (!parsed.success) {
      setProblem(parsed.error.issues[0]?.message)
      return
    }
    setIsSaving(true)
    try {
      const result = await chooseUsername({ data: { username: parsed.data } })
      if (result === 'taken') {
        setProblem('That username is taken.')
        return
      }
      await router.invalidate({ sync: true })
      await router.navigate({ to: '/' })
    } catch {
      setProblem('The username was not saved. Try again.')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <Form
      validationBehavior="aria"
      className="flex flex-col gap-4"
      onSubmit={(event: FormEvent) => {
        event.preventDefault()
        void save()
      }}
    >
      <TextField
        name="username"
        value={username}
        onChange={(value) => {
          setUsername(value)
          setProblem(undefined)
        }}
        isInvalid={problem !== undefined}
        autoComplete="off"
        spellCheck="false"
        className="flex flex-col gap-2"
      >
        <Label className="text-white">Username</Label>
        <Input
          autoCapitalize="none"
          className="rounded-lg bg-neutral-800 px-4 py-2 text-white invalid:outline-red-400"
        />
        <Text slot="description" className="text-sm">
          <span className="block">Example: pixel_fan92</span>3 to 20 letters,
          numbers or underscores. Everyone can see it, and you can change it
          later.
        </Text>
        <FieldError className="text-sm text-red-400">{problem}</FieldError>
      </TextField>
      <Button
        type="submit"
        isDisabled={isSaving}
        className="rounded-lg bg-white px-4 py-2 text-neutral-900 disabled:opacity-60"
      >
        Save
      </Button>
    </Form>
  )
}
