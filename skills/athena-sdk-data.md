# Athena SDK Data Access Guide

Use the Athena Python SDK (`athena-intelligence`) or TypeScript SDK (`@athenaintel/sdk`) to fetch files, folders, assets, run queries, and interact with the Athena platform programmatically.

---

## Installation

**Python:**
```bash
pip install athena-intelligence
```

**TypeScript:**
```bash
npm install @athenaintel/sdk
```

---

## Authentication

**Python:**
```python
from athena import Athena, AsyncAthena

# Via environment variable ATHENA_API_KEY (recommended)
client = Athena()

# Explicit API key
client = Athena(api_key="sk-...")

# Async client
client = AsyncAthena(api_key="sk-...")
```

**TypeScript:**
```typescript
import AthenaIntelligence from "@athenaintel/sdk";

const client = new AthenaIntelligence({ apiKey: "sk-..." });
```

---

## Assets (Files, Folders, Documents)

### List assets
```python
assets = client.assets.list(limit=20, offset=0)
for asset in assets.data:
    print(asset.id, asset.title, asset.media_type)
```

### Get single asset
```python
asset = client.assets.get(asset_id="asset_abc123")
print(asset.title, asset.media_type, asset.created_at)
```

### Create asset
```python
# Types: 'spreadsheet', 'sheet', 'document', 'doc', 'folder'
result = client.assets.create(
    asset_type="document",
    title="Q1 Report",
    parent_folder_id="folder_xyz",  # optional
)
print(result.asset_id)
```

### Create project (with metadata)
```python
result = client.assets.create_project(
    title="Acme Corp Deal",
    project_type="company",
    custom_metadata={"industry": "tech", "stage": "Series B"},
    share_with_emails=["analyst@company.com"],
    tags=["active", "priority"],
)
```

### List folder contents
```python
# List specific folder
contents = client.tools.list_contents(asset_id="folder_xyz")

# List entire workspace (omit asset_id)
workspace = client.tools.list_contents()
```

---

## File Operations

### Download file
```python
file_bytes = client.tools.get_file(asset_id="asset_abc123")
# Returns io.BytesIO
```

### Get asset as DataFrame (tabular data)
```python
import pandas as pd

df = client.tools.get_asset(asset_id="asset_abc123")
# Returns pd.DataFrame for spreadsheets/CSVs, AthenaAsset for others
```

### Read specific columns/rows
```python
df = client.tools.data_frame(
    asset_id="asset_abc123",
    columns=["Name", "Revenue", "Status"],
    row_limit=100,
    sheet_name="Sheet1",
)
```

### Read directly to DataFrame
```python
df = client.tools.read_data_frame(asset_id="asset_abc123")
# Supports Excel, CSV, Parquet — passes kwargs to pandas
```

### Stream large files
```python
for chunk in client.tools.raw_data(asset_id="asset_abc123"):
    process(chunk)
```

### Upload / save assets

The `save_asset` method accepts a `file` parameter as a tuple of `(filename, data, content_type)`:

```python
import pandas as pd
import io

# Upload a DataFrame as CSV
df = pd.DataFrame({"Name": ["Alice", "Bob"], "Score": [95, 87]})
csv_buffer = df.to_csv(index=False).encode("utf-8")
result = client.tools.save_asset(
    file=("scores.csv", csv_buffer, "text/csv"),
    parent_folder_id="folder_xyz",  # optional
)

# Upload a DataFrame as Parquet
parquet_buffer = io.BytesIO()
df.to_parquet(parquet_buffer, index=False)
result = client.tools.save_asset(
    file=("data.parquet", parquet_buffer.getvalue(), "application/octet-stream"),
)

# Upload raw bytes (e.g., PDF, image)
with open("report.pdf", "rb") as f:
    result = client.tools.save_asset(
        file=("report.pdf", f.read(), "application/pdf"),
    )

# Upload a JSON file
import json
data = {"key": "value", "items": [1, 2, 3]}
result = client.tools.save_asset(
    file=("data.json", json.dumps(data).encode("utf-8"), "application/json"),
)
```

**Important:** Always convert DataFrames to bytes (CSV or Parquet) before passing to `save_asset`. Do not pass a DataFrame object directly — it will fail with a serialization error.

### Displaying data in tool output

The `display()` function in the sandbox does **not** handle pandas DataFrames or Series directly — it will fail with `TypeError: Object of type Series is not JSON serializable`.

```python
# ❌ WRONG — will crash with serialization error
display(df)

# ✅ Use print for DataFrames
print(df.to_string())

# ✅ Or convert to records for JSON-safe display
display(df.to_dict(orient="records"))

# ✅ Plotly figures work directly with display
import plotly.graph_objects as go
fig = go.Figure(...)
display(fig)  # works fine
```

**Rule:** Use `display()` only for Plotly figures and JSON-serializable objects. For DataFrames, use `print(df.to_string())` or `print(df.to_markdown())`.

### Get asset content (extracted text)
```python
content = client.tools.get_asset_content(asset_id="asset_abc123")
```

### Get screenshot of asset page
```python
screenshot = client.tools.get_asset_screenshot(
    asset_id="asset_abc123",
    page_number=1,
)
```

---

## Spreadsheet Operations

```python
sheets = client.tools.sheets

# Update a single cell (1-based indexing)
sheets.update_cell(asset_id="asset_abc", column=1, row=2, value="Hello")

# Update a range
sheets.update_sheet_range(
    asset_id="asset_abc",
    sheet_id=0,
    grid_range={"startRow": 0, "endRow": 5, "startCol": 0, "endCol": 3},
    values=[["A", "B", "C"], [1, 2, 3], [4, 5, 6]],
)

# Get table data
table = sheets.get_table(asset_id="asset_abc", table_name="Sales")

# Insert row
sheets.insert_table_row(
    asset_id="asset_abc",
    table_name="Sales",
    row_data={"Product": "Widget", "Revenue": 5000},
)

# Create new sheet tab
sheets.create_new_sheet_tab(asset_id="asset_abc", sheet_title="Summary")

# Format cells
sheets.format_sheet_range(
    asset_id="asset_abc",
    sheet_id=0,
    grid_range={"startRow": 0, "endRow": 1, "startCol": 0, "endCol": 5},
    text_format={"bold": True},
    cell_format={"backgroundColor": {"red": 0.9, "green": 0.9, "blue": 1.0}},
)
```

---

## Database Operations

```python
db = client.databases

# List tables
tables = db.list_tables(asset_id="db_asset_id")

# Query with PostgREST-style filters
# Operators: eq, neq, gt, gte, lt, lte, like, ilike, in, is.null
data = db.select(
    asset_id="db_asset_id",
    table_name="customers",
    select="name,email,revenue",
    order="revenue.desc",
    limit=50,
)

# Insert rows
db.insert(
    asset_id="db_asset_id",
    table_name="customers",
    data={"name": "Alice", "email": "alice@example.com", "revenue": 50000},
    return_representation=True,
)

# Update rows (filters required unless force=True)
db.update(
    asset_id="db_asset_id",
    table_name="customers",
    data={"status": "active"},
    # Pass filters as query params: ?revenue=gt.10000
)

# Delete rows
db.delete(
    asset_id="db_asset_id",
    table_name="customers",
    # Pass filters as query params: ?status=eq.inactive
)

# Get table schema
schema = db.get_table_schema(asset_id="db_asset_id", table_name="customers")
# Returns column names, types, nullability, defaults
```

---

## SQL Queries

```python
# Execute raw SQL across one or more databases
result = client.query.execute(
    sql_command="SELECT name, SUM(revenue) FROM sales GROUP BY name ORDER BY 2 DESC",
    database_asset_ids=["db_asset_id"],
)
# Returns DataFrame-like result

# Execute saved SQL snippet
result = client.query.execute_snippet(snippet_asset_id="snippet_abc")
```

---

## Agents

### General agent
```python
from athena import GeneralAgentRequest, GeneralAgentConfig, InputMessage

response = client.agents.general.invoke(
    request=GeneralAgentRequest(
        config=GeneralAgentConfig(enabled_tools=["search", "web_browse"]),
        messages=[InputMessage(content="Latest Tesla news?", role="user")],
    )
)
```

### Specialized agents
```python
# Research agent
response = client.agents.research.invoke(
    config={"search_depth": "deep"},
    messages=[{"role": "user", "content": "Market trends in AI"}],
)

# SQL agent
response = client.agents.sql.invoke(
    config={"database_ids": ["db_123"]},
    messages=[{"role": "user", "content": "Count active users by region"}],
)

# Drive agent
response = client.agents.drive.invoke(
    config={"folder_path": "/documents"},
    messages=[{"role": "user", "content": "Find all PDF files"}],
)

# Custom agent by ID
response = client.agents.invoke_by_id(
    agent_id="agent_123",
    config={},
    messages=[{"role": "user", "content": "Run analysis"}],
)
```

---

## AOP (Agent Operating Procedures)

```python
from athena import AopExecuteRequestIn

# Async execution (recommended)
response = client.aop.execute_async(
    request=AopExecuteRequestIn(
        asset_id="aop_asset_id",
        user_inputs={"company": "Acme Corp", "quarter": "Q1 2024"},
    )
)
thread_id = response.thread_id

# Poll for completion
status = client.threads.get_status(thread_id=thread_id)
print(status.status)  # "running" | "completed" | "failed"
```

---

## Error Handling

```python
from athena import (
    UnauthorizedError,
    NotFoundError,
    UnprocessableEntityError,
    BadRequestError,
    InternalServerError,
)

try:
    asset = client.assets.get(asset_id="invalid")
except NotFoundError:
    print("Asset not found")
except UnauthorizedError:
    print("Check your API key")
```

---

## Using in Athena App Frontend Tools

You can call the Python SDK from a frontend tool by routing through a backend endpoint, or use the TypeScript SDK directly in the browser:

```typescript
import AthenaIntelligence from "@athenaintel/sdk";

const client = new AthenaIntelligence({ apiKey: "..." });

// List assets
const assets = await client.assets.list({ limit: 20 });

// Get file content
const content = await client.tools.getAssetContent({ asset_id: "..." });

// Query database
const data = await client.databases.select({
    asset_id: "db_id",
    table_name: "customers",
    select: "name,email",
    limit: 50,
});
```

Or define a frontend tool that fetches data and surfaces it in chat:

```tsx
import type { Toolkit } from "@athenaintel/react";
import AthenaIntelligence from "@athenaintel/sdk";

const athena = new AthenaIntelligence({ apiKey: "..." });

const DATA_TOOLS: Toolkit = {
  fetch_asset_summary: {
    description: "Fetch metadata and summary for an Athena asset by ID",
    parameters: {
      type: "object",
      properties: {
        asset_id: { type: "string", description: "The asset ID to look up" },
      },
      required: ["asset_id"],
    },
    execute: async ({ asset_id }) => {
      const asset = await athena.assets.get({ asset_id });
      return {
        title: asset.title,
        type: asset.media_type,
        created: asset.created_at,
        summary: asset.summary,
      };
    },
  },
  list_folder: {
    description: "List contents of an Athena folder",
    parameters: {
      type: "object",
      properties: {
        folder_id: { type: "string", description: "Folder asset ID (omit for workspace root)" },
      },
    },
    execute: async ({ folder_id }) => {
      const contents = await athena.tools.listContents({
        asset_id: folder_id || undefined,
      });
      return contents;
    },
  },
};
```
