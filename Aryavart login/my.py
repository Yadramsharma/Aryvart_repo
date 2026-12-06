import mysql.connector

# Connect to MySQL
db = mysql.connector.connect(
    host="localhost",
    user="aryavart",
    password="anuj",  # Change if needed
)

cursor = db.cursor()

# ✅ Create Database
cursor.execute("CREATE DATABASE IF NOT EXISTS aryavart")
print("✅ Database created successfully!")

# ✅ Use the correct database name
cursor.execute("USE aryavart")
print("✅ Database selected successfully!")

# ✅ Create Table
cursor.execute("""
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(100),
    password VARCHAR(100)
)
""")
print("✅ Table created successfully!")

# ✅ Insert Data
sql = "INSERT INTO users (username, password) VALUES (%s, %s)"
val = ("", "")
cursor.execute(sql, val)
db.commit()
print("✅ Data inserted successfully!")

# ✅ Read Data
cursor.execute("SELECT * FROM users")
rows = cursor.fetchall()

for row in rows:
    print(row)

# ✅ Close connection
db.close()
