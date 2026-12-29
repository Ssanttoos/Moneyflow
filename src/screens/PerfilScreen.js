import { useState } from 'react';
import { ScrollView, Switch, TextInput, View } from 'react-native';
import { useFinance } from '../hooks/useFinance';
import { Text, Button } from '../components/ui';
import { C, s } from '../styles/theme';

export default function PerfilScreen() {
  const { settings, saveSettings } = useFinance();
  const [name, setName] = useState(settings.name);
  return (
    <ScrollView style={s.screen} contentContainerStyle={s.content} keyboardShouldPersistTaps="handled">
      <View style={s.card}>
        <Text style={s.title}>Como podemos chamar você?</Text>
        <TextInput style={s.input} value={name} onChangeText={setName} placeholder="Seu nome" placeholderTextColor={C.muted} />
        <Button label="Salvar nome" onPress={() => saveSettings({ name: name.trim() })} />
      </View>
      <View style={[s.card, s.row]}>
        <Text>Ocultar valores no início e nos relatórios</Text>
        <Switch value={settings.hide} onValueChange={(hide) => saveSettings({ hide })} trackColor={{ true: C.green }} />
      </View>
    </ScrollView>
  );
}
