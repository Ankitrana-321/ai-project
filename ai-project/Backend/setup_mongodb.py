
"""
MongoDB Atlas Setup Helper
This script helps you set up MongoDB Atlas and test the connection
"""

import subprocess
import os
from pathlib import Path

def setup_instructions():
    print("""
╔════════════════════════════════════════════════════════════════╗
║           MongoDB Atlas Setup Instructions                     ║
╚════════════════════════════════════════════════════════════════╝

STEP 1: Create MongoDB Atlas Account
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
1. Go to: https://www.mongodb.com/cloud/atlas/register
2. Sign up with email/Google/GitHub
3. Create free organization

STEP 2: Create a Cluster
━━━━━━━━━━━━━━━━━━━━━━━
1. Click "Create" -> Select "M0 Free"
2. Choose region (closest to you)
3. Wait for cluster to be ready (1-2 minutes)

STEP 3: Get Connection String
━━━━━━━━━━━━━━━━━━━━━━━━━━━
1. Click "Connect" on your cluster
2. Choose "Python" (not Compass)
3. Copy the connection string
   Format: mongodb+srv://<username>:<password>@<cluster>.mongodb.net/?retryWrites=true&w=majority

STEP 4: Add Connection String to .env
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
1. Open Backend/.env file
2. Replace the MONGO_URI with your connection string
3. Make sure to:
   - Replace <username> with your DB user
   - Replace <password> with your DB password
   - Keep everything after the @ symbol the same

EXAMPLE .env:
━━━━━━━━━━━
MONGO_URI=mongodb+srv://myuser:mypassword@cluster0.abc123.mongodb.net/
DB_NAME=loginpage
OPENAI_API_KEY=

STEP 5: Run Backend
━━━━━━━━━━━━━━━━
cd Backend
python main.py

Your API will be at: http://localhost:8000
API Documentation: http://localhost:8000/docs

═══════════════════════════════════════════════════════════════════
""")

    choice = input("\nHave you already set up MongoDB Atlas? (yes/no): ").lower().strip()
    return choice == 'yes'

def test_mongodb_connection():
    """Test MongoDB connection"""
    from dotenv import load_dotenv
    
    # Load .env
    env_path = Path(__file__).parent / '.env'
    load_dotenv(env_path)
    
    mongo_uri = os.getenv('MONGO_URI')
    
    if not mongo_uri or 'username' in mongo_uri:
        print("❌ MONGO_URI not configured properly in .env")
        return False
    
    try:
        from motor.motor_asyncio import AsyncIOMotorClient
        import asyncio
        
        async def check_connection():
            client = AsyncIOMotorClient(mongo_uri)
            try:
                await client.admin.command('ping')
                print("✅ MongoDB Connection Successful!")
                return True
            except Exception as e:
                print(f"❌ MongoDB Connection Failed: {e}")
                return False
            finally:
                client.close()
        
        # Run the check
        result = asyncio.run(check_connection())
        return result
    
    except Exception as e:
        print(f"❌ Error testing connection: {e}")
        return False

if __name__ == '__main__':
    if setup_instructions():
        print("\n🔄 Testing MongoDB connection...")
        if test_mongodb_connection():
            print("\n✅ Ready to run the backend!")
            cmd = input("\nStart backend now? (yes/no): ").lower().strip()
            if cmd == 'yes':
                subprocess.run(['python', 'main.py'])
        else:
            print("\n❌ Please check your .env file and try again")
    else:
        print("\n📝 Please complete the MongoDB Atlas setup first")
        print("Once done, run this script again!")
