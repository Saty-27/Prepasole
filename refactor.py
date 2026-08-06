import os
import sys

def replace_in_file(filepath):
    try:
        with open(filepath, 'r', encoding='utf-8') as f:
            content = f.read()
    except Exception as e:
        return False
        
    new_content = content.replace("PREPASOLE", "PREPASOLE")
    new_content = new_content.replace("Prepasole", "Prepasole")
    new_content = new_content.replace("prepasole", "prepasole")
    
    if new_content != content:
        with open(filepath, 'w', encoding='utf-8') as f:
            f.write(new_content)
        return True
    return False

def rename_file(filepath):
    dir_name = os.path.dirname(filepath)
    base_name = os.path.basename(filepath)
    
    new_base_name = base_name.replace("PREPASOLE", "PREPASOLE")
    new_base_name = new_base_name.replace("Prepasole", "Prepasole")
    new_base_name = new_base_name.replace("prepasole", "prepasole")
    
    if new_base_name != base_name:
        new_filepath = os.path.join(dir_name, new_base_name)
        os.rename(filepath, new_filepath)
        print(f"Renamed {filepath} to {new_filepath}")
        return new_filepath
    return filepath

def walk_dir(directory):
    for root, dirs, files in os.walk(directory):
        if 'node_modules' in root or '.git' in root or 'dist' in root or '.gemini' in root:
            continue
            
        # First rename the files
        for filename in files:
            filepath = os.path.join(root, filename)
            new_filepath = rename_file(filepath)
            
            # Then replace contents in the (possibly renamed) file
            if replace_in_file(new_filepath):
                print(f"Replaced text in {new_filepath}")

if __name__ == "__main__":
    if len(sys.argv) > 1:
        target_dir = sys.argv[1]
    else:
        target_dir = os.getcwd()
    print(f"Running refactor in {target_dir}")
    walk_dir(target_dir)
