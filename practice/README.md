# Blog queries and data modeling

Run `mongosh --file practice/blog.js` from this branch against a local development server. Each run creates a separate nrdb_practice database with a unique suffix and prints its name. The script leaves the data available for inspection in Compass.

The slide exercises use short string IDs. This example uses a small fixture with the requested counts of three users, five posts and six comments. The REST project uses ObjectIds and its own larger fixtures.

```mermaid
erDiagram
    USERS ||--o{ POSTS : writes
    USERS ||--o{ COMMENTS : writes
    POSTS ||--o{ COMMENTS : receives
    USERS {
        string _id PK
        string name
        object address
        array skills
        string bio
    }
    POSTS {
        string _id PK
        string userId FK
        string title
        string content
        string createdAt
        string status
        int views
        array tags
    }
    COMMENTS {
        string _id PK
        string postId FK
        string userId FK
        string content
        string createdAt
    }
```

A post keeps its own title, content, timestamp, status, view count and tags. An author's name can change, so posts reference a single user record. Comments grow independently and need pagination, so they live in a separate collection keyed by postId. A small address belongs to its user and is read with that user. Embedding it saves an extra query. The refactor supplies empty tag arrays on the three posts that lacked them.

## Measured results

| Query for user 1 | Plan | Documents examined | Returned |
| --- | --- | ---: | ---: |
| Before indexing | COLLSCAN | 5 | 2 |
| Ascending userId | IXSCAN with FETCH | 2 | 2 |
| userId ascending and createdAt descending, newest first | IXSCAN with FETCH | 2 | 2 |

The compound index serves the equality filter and the requested order. No separate sort stage appeared. A scalar tag filter matched both arrays containing mongodb. The two bounds on views apply together, so only the post with five views satisfied the open interval from zero to ten.

## Two questions answered by the aggregation

- Who wrote the most posts? Alice and Bob tied with two each.
- Whose posts had the most views on average? Alice averaged 62.5 after the test increments. Bob and Carol averaged zero.
