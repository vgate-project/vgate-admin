type FieldType = 'number' | 'quota' | 'text' | 'textarea' | 'select' | 'switch' | 'tags' | 'lines'

export interface FieldDef {
  key: string
  label: string
  desc?: string
  type: FieldType
  options?: { label: string; value: string }[]
}

export interface CategoryDef {
  key: string
  label: string
  hint: string
  fields: FieldDef[]
  children?: CategoryDef[] // when present, this category renders nested sub-tabs
}
