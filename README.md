# Non Relational Databases

| Lab | Solution | Local checks passed |
| --- | --- | --- |
| MongoDB Shell | [Blog queries, schema and index measurements](practice/) | Three query plans verified |
| 01-intro | [Books and publishers](sample.js) | 7 of 7 |
| 02-nodeJs | [Users, embedded addresses and skills](https://github.com/volkan-babayigit/norelational-databases/tree/02-nodeJs) | 7 of 7 |
| 03-restAPI | [Blog API, setup and tests](https://github.com/volkan-babayigit/norelational-databases/tree/03-restAPI) | 21 of 21 |

Use a dedicated MongoDB instance for the exercises. The books script clears book_db.books. The user seed and REST seed replace lab data in blog_db.

## Books lab

Install Node.js and run MongoDB locally on port 27017. From the repository root run the following commands.

```sh
npm install
node sample.js
node grading/grade.js
```

The script inserts seven books, lists their titles, retrieves one and then all books published in France, and prints the tags for each tagged book. The publisher is embedded so a single document contains its name and country.
