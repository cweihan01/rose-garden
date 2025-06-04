import AddTagModal from 'components/AddTagModal';
import FlowerBorderBackground from 'components/FlowerBorderBackground';
import { addTag, clearAllTags } from 'db/api';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';

// List of initial tags
const initialTags = [
  'Sports',
  'Family',
  'Social',
  'School',
  'Entertainment',
  'Food',
  'Music',
  'Pets',
  'Shopping',
  'Reading',
  'Travel',
];

export default function InterestScreen() {
  const router = useRouter();

  const [availableTags, setAvailableTags] = useState<string[]>([...initialTags]);
  const [selectedSet, setSelectedSet] = useState<Set<string>>(new Set());
  const [showAddModal, setShowAddModal] = useState<boolean>(false);
  const [newTagText, setNewTagText] = useState<string>('');

  const toggleTag = (tag: string) => {
    const updated = new Set(selectedSet);
    if (updated.has(tag)) updated.delete(tag);
    else updated.add(tag);
    setSelectedSet(updated);
  };

  const addNewTag = () => {
    const trimmed = newTagText.trim();
    if (!trimmed || availableTags.includes(trimmed)) {
      setNewTagText('');
      setShowAddModal(false);
      return;
    }
    setAvailableTags((prev) => [...prev, trimmed]);
    setSelectedSet((prev) => {
      const updated = new Set(prev);
      updated.add(trimmed);
      return updated;
    });
    setNewTagText('');
    setShowAddModal(false);
  };

  const handleSubmit = async () => {
    // TEMP: to avoid messing up the database seeding (JournalEntryTagsTable),
    // don't clear tags for now
    // await clearAllTags();

    // Insert each selected tag into database
    for (const tagName of Array.from(selectedSet)) {
      await addTag({ name: tagName, bgcolor: '#F18C9A' });
    }

    console.log('Tags saved:', Array.from(selectedSet));
    router.replace('/screens/CalendarComponent');
  };

  return (
    <FlowerBorderBackground>
      {/* Header */}
      <Text className="text-darkBrown mt-20 text-left font-fredoka text-5xl font-bold">
        What are your{'\n'}interests?
      </Text>
      <Text className="text-darkBrown mb-6 font-fredoka text-lg">
        This will help us figure out your tags!
      </Text>

      {/* Tags */}
      <View className="mb-8 flex-row flex-wrap gap-2">
        {availableTags.map((tag) => {
          const isSelected = selectedSet.has(tag);
          return (
            <TouchableOpacity
              key={tag}
              onPress={() => toggleTag(tag)}
              className={`rounded-full border-2 px-4 py-2 ${
                isSelected ? 'border-darkBrown bg-secondary' : 'border-darkBrown bg-transparent'
              }`}>
              <Text
                className={`text-md font-fredoka ${isSelected ? 'text-white' : 'text-darkBrown'}`}>
                {tag}
              </Text>
            </TouchableOpacity>
          );
        })}

        {/* Add tag button */}
        <TouchableOpacity
          onPress={() => setShowAddModal(true)}
          className="border-darkBrown rounded-full border-2 bg-transparent px-3 py-2">
          <Text className="text-darkBrown font-fredoka text-sm">+</Text>
        </TouchableOpacity>
      </View>

      {/* Submit tags button */}
      <TouchableOpacity
        onPress={handleSubmit}
        className="self-center rounded-full bg-accent px-10 py-3">
        <Text className="font-fredoka text-lg font-bold text-white">Let's Get Started</Text>
      </TouchableOpacity>

      {/* Add tag modal */}
      <AddTagModal
        visible={showAddModal}
        newTagText={newTagText}
        setNewTagText={setNewTagText}
        onCancel={() => {
          setShowAddModal(false);
          setNewTagText('');
        }}
        onAdd={addNewTag}
      />
    </FlowerBorderBackground>
  );
}
