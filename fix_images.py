import json

# Read the db.json file
with open('db.json', 'r', encoding='utf-8') as f:
    data = json.load(f)

# Replace the broken dosa image with a working one
broken_dosa_id = 'photo-1694672867892-1a7c1c6b7e3e'
working_dosa_id = 'photo-1668236543090-82eba5ee5976'  # Verified working dosa image

count = 0
for product in data['products']:
    if 'image' in product and broken_dosa_id in product['image']:
        product['image'] = product['image'].replace(broken_dosa_id, working_dosa_id)
        print(f"✅ Fixed image for: {product['name']}")
        count += 1

# Write back to db.json
with open('db.json', 'w', encoding='utf-8') as f:
    json.dump(data, f, indent=2, ensure_ascii=False)

print(f"\n🎉 Fixed {count} broken image(s)!")
