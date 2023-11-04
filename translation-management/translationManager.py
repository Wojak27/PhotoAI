import json
import argparse

"""
Basically, run this to create diff file (tmp.json): python translationManager.py -d -tf new/sv.json -mf ../../lang/sv.json
Run this to merge: python translationManager.py -m -tf new/sv.json -mf tmp.json



Previously used: 

python translationManager.py -d -mf new_messages/sv.json -tf old_trans/sv.json


"""

parser = argparse.ArgumentParser(
                    prog = 'ProgramName',
                    description = 'What the program does',
                    epilog = 'Text at the bottom of help')

# Define the type of the operation
parser.add_argument('-d', '--make-diff', action='store_true', dest="is_diff")
parser.add_argument('-m', '--make-merge', action='store_true', dest="is_merge")  
parser.add_argument('-mf', '--message-file', required=True, dest="messages_file", help="The new messages file (should always be in english) or the diff file (only the updates)")
parser.add_argument('-tf' , '--translations-file', required=True, dest="translations_file", help="The old translations file or the file to merge with")



def merge_file(new_changes, current_translations, translations_file="new.json"):
    for key in new_changes.keys():
        current_translations[key] = new_changes[key]
    # Serializing json
    json_object = json.dumps(current_translations, indent=4, ensure_ascii=False)
    # Writing to sample.json
    with open(translations_file, "w", encoding='ISO-8859-1') as outfile:
        outfile.write(json_object)
    

def make_diff_file(new_file, old_file, out_path="./tmp.json"):
    print("Diff file saved")
    current_keys = old_file.keys()
    tmp = {}
    for new_key in new_file.keys():
        if(new_key in current_keys):
            continue
        tmp[new_key] = new_file[new_key]
    # Serializing json
    json_object = json.dumps(tmp, indent=4, ensure_ascii=False)
    # Writing to sample.json
    with open(out_path, "w", encoding='ISO-8859-1') as outfile:
        outfile.write(json_object)

if __name__ == "__main__":
    args = parser.parse_args()
    if(args.is_diff and args.is_merge):
        raise Exception("Can only pick one")
    m = open(args.messages_file, encoding='ISO-8859-1')
    t = open(args.translations_file, encoding='ISO-8859-1')
    messages_json = json.load(m)
    translations_json = json.load(t)
    if(args.is_diff):
        make_diff_file(messages_json, translations_json)
    elif(args.is_merge):
        merge_file(messages_json, translations_json, args.translations_file)
    m.close()
    t.close()
    print("Done")