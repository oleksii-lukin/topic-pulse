# Convex to DBML Converter

This script automatically converts Convex schema definitions to DBML (Database Markup Language) format, which can be used with [dbdiagram.io](https://dbdiagram.io) to visualize your database schema.

## Usage

### Command Line

```bash
# Generate DBML from convex/schema.ts to convex/schema.dbml
npx tsx scripts/convex-to-dbml.ts convex/schema.ts

# Generate to a custom output file
npx tsx scripts/convex-to-dbml.ts convex/schema.ts custom-output.dbml

# Use the npm script
pnpm dbml:generate
```

### Programmatic Usage

```typescript
import { ConvexToDBMLConverter } from './scripts/convex-to-dbml';

const converter = new ConvexToDBMLConverter('convex/schema.ts');
const dbml = converter.convert();
console.log(dbml);
```

## Features

- ✅ Converts Convex `defineTable` definitions to DBML tables
- ✅ Handles all Convex value types (`v.string()`, `v.number()`, `v.boolean()`, `v.any()`)
- ✅ Supports `v.optional()` wrapper
- ✅ Supports `v.array()` wrapper
- ✅ Converts `v.id()` references to DBML relationships
- ✅ Parses `v.union()` with `v.literal()` values
- ✅ Handles `v.object()` as JSON type
- ✅ Extracts comments as notes
- ✅ Parses default values from comments
- ✅ Converts all indexes to DBML index format
- ✅ Preserves table and field ordering

## Limitations

The converter has some known limitations with complex nested structures:

1. **Object Arrays**: Fields like `weeklyAvailability: v.array(v.object({...}))` may not parse perfectly
2. **Complex Comments**: Multiple comment formats might not extract cleanly
3. **Nested Objects**: Deep nesting in object definitions may need manual adjustment

## Output Format

The generated DBML includes:

- All tables with proper field types
- Primary keys (`id string [pk]`)
- Foreign key relationships (`string [ref: > table.id]`)
- Array relationships (`"id<table>[]"`)
- Optional fields (`[optional]`)
- Field notes from comments (`[note: '...']`)
- Default values (`[default: value]`)
- Union type notes (`[note: 'value1 | value2']`)
- All indexes with proper naming

## Example

### Input (Convex Schema)
```typescript
export default defineSchema({
  users: defineTable({
    clerkId: v.string(),
    name: v.optional(v.string()),
    interests: v.array(v.id("interests")),
    weeklyAvailability: v.optional(
      v.array(
        v.object({
          day: v.string(),
          slots: v.array(v.string()),
        })
      )
    ),
  })
    .index("by_clerk_id", ["clerkId"]),
});
```

### Output (DBML)
```dbml
Table users {
  id string [pk]
  clerkId string
  name string [optional]
  interests "id<interests>[]"
  weeklyAvailability string [optional]
  day string
  slots "string[]"

  Indexes {
    clerkId [name: "by_clerk_id"]
  }
}
```

## Development

To extend or modify the converter:

1. **Parser Logic**: Modify `parseFieldValue()` for new type detection
2. **Output Format**: Update `generateFieldLine()` for custom DBML formatting
3. **Schema Detection**: Enhance `parseSchema()` for new patterns

## Testing

Test the converter with your schema:

```bash
# Test conversion
npx tsx scripts/convex-to-dbml.ts convex/schema.ts test-output.dbml

# Compare with expected output
diff test-output.dbml expected-schema.dbml
```

## Integration

The converter is integrated into the project's npm scripts:

```json
{
  "scripts": {
    "dbml:generate": "tsx scripts/convex-to-dbml.ts convex/schema.ts"
  }
}
```

You can run `pnpm dbml:generate` to quickly generate the latest DBML schema from your Convex definitions.
