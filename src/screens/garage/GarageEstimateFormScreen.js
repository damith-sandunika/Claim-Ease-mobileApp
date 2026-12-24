import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { estimateApi } from '../../api';
import { getErrorMessage } from '../../api/axiosInstance';
import PageTitleBanner from '../../components/PageTitleBanner';
import { Button, Card, ChipSelector, InputField } from '../../components/UI';
import { COLORS, RADIUS } from '../../theme/tokens';
import { formatRs, LINE_ITEM_CATEGORIES } from '../../utils/constants';

export default function GarageEstimateFormScreen({ route, navigation }) {
  const { claimId, claimNumber, mode = 'ESTIMATE', quotedAmount = '' } = route.params;
  const isFinalBill = mode === 'FINAL_BILL';

  const [estimatedDays, setEstimatedDays] = useState('5');
  const [notes, setNotes] = useState('');
  const [items, setItems] = useState([
    { category: 'PARTS', description: '', quantity: '1', unitPrice: '' },
  ]);

  const [finalAmount, setFinalAmount] = useState(quotedAmount ? String(quotedAmount) : '');
  const [invoiceUrl, setInvoiceUrl] = useState('');
  const [varianceNotes, setVarianceNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const updateItem = (idx, key, val) => {
    setItems((prev) => prev.map((it, i) => (i === idx ? { ...it, [key]: val } : it)));
  };

  const addItem = () => {
    setItems((prev) => [...prev, { category: 'LABOR', description: '', quantity: '1', unitPrice: '' }]);
  };

  const removeItem = (idx) => {
    if (items.length <= 1) return;
    setItems((prev) => prev.filter((_, i) => i !== idx));
  };

  const grandTotal = items.reduce(
    (sum, it) => sum + (Number(it.quantity) || 0) * (Number(it.unitPrice) || 0),
    0
  );

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      if (isFinalBill) {
        if (!finalAmount || !invoiceUrl.trim()) {
          Alert.alert('Required Fields', 'Please enter Final Amount (Rs.) and Invoice URL/Reference.');
          setSubmitting(false);
          return;
        }
        await estimateApi.submitFinalBill(claimId, {
          finalAmount: Number(finalAmount),
          invoiceUrl: invoiceUrl.trim(),
          varianceNotes: varianceNotes.trim() || null,
        });
        Alert.alert('Final Bill Submitted', 'Final repair invoice submitted for payment settlement.');
      } else {
        const cleanItems = items
          .filter((i) => i.description.trim() && Number(i.unitPrice) > 0)
          .map((i) => ({
            category: i.category,
            description: i.description.trim(),
            quantity: Number(i.quantity) || 1,
            unitPrice: Number(i.unitPrice),
          }));
        if (cleanItems.length === 0) {
          Alert.alert('Add Line Items', 'Please enter at least one valid repair line item with unit price.');
          setSubmitting(false);
          return;
        }
        await estimateApi.submitEstimate(claimId, {
          estimatedDays: Number(estimatedDays) || 5,
          notes: notes.trim() || null,
          lineItems: cleanItems,
        });
        Alert.alert('Quote Submitted', `Repair quote of ${formatRs(grandTotal)} submitted successfully.`);
      }
      navigation.goBack();
    } catch (err) {
      Alert.alert('Error', getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.content}>
      <PageTitleBanner
        title={isFinalBill ? `Final Bill • ${claimNumber}` : `Submit Quote • ${claimNumber}`}
        subtitle={
          isFinalBill
            ? 'Submit completed repair invoice for final payout'
            : 'Build itemized parts, labor, and paint repair quote'
        }
        onBack={() => navigation.goBack()}
      />

      {isFinalBill ? (
        <Card title="Final Repair Invoice">
          <InputField
            label="Final Invoice Amount (Rs.)"
            value={finalAmount}
            onChangeText={setFinalAmount}
            keyboardType="numeric"
            placeholder="185000"
          />
          <InputField
            label="Invoice Document URL / Ref"
            value={invoiceUrl}
            onChangeText={setInvoiceUrl}
            placeholder="https://... or INV-2026-001"
          />
          <InputField
            label="Variance Notes (Required if exceeding approved amount)"
            value={varianceNotes}
            onChangeText={setVarianceNotes}
            multiline
            numberOfLines={3}
            placeholder="Explain any additional parts or labor variance..."
          />
          <Button
            title="Submit Final Bill"
            variant="success"
            size="lg"
            loading={submitting}
            onPress={handleSubmit}
          />
        </Card>
      ) : (
        <>
          <Card title="Repair Line Items" right={<Button title="+ Add Item" size="sm" variant="secondary" onPress={addItem} />}>
            {items.map((item, idx) => (
              <View key={idx} style={styles.lineBox}>
                <View style={styles.lineHead}>
                  <Text style={styles.lineTitle}>Item #{idx + 1}</Text>
                  {items.length > 1 && (
                    <TouchableOpacity onPress={() => removeItem(idx)}>
                      <Ionicons name="trash-outline" size={16} color={COLORS.rose} />
                    </TouchableOpacity>
                  )}
                </View>
                <ChipSelector
                  label="Category"
                  options={LINE_ITEM_CATEGORIES}
                  value={item.category}
                  onChange={(v) => updateItem(idx, 'category', v)}
                />
                <InputField
                  label="Description"
                  value={item.description}
                  onChangeText={(v) => updateItem(idx, 'description', v)}
                  placeholder="e.g., Front Bumper Replacement"
                />
                <View style={styles.twoCol}>
                  <InputField
                    label="Qty"
                    value={item.quantity}
                    onChangeText={(v) => updateItem(idx, 'quantity', v)}
                    keyboardType="numeric"
                    style={{ flex: 0.35 }}
                  />
                  <InputField
                    label="Unit Price (Rs.)"
                    value={item.unitPrice}
                    onChangeText={(v) => updateItem(idx, 'unitPrice', v)}
                    keyboardType="numeric"
                    placeholder="45000"
                    style={{ flex: 0.65 }}
                  />
                </View>
              </View>
            ))}

            <View style={styles.totalBar}>
              <Text style={styles.totalLabel}>Estimated Grand Total</Text>
              <Text style={styles.totalValue}>{formatRs(grandTotal)}</Text>
            </View>
          </Card>

          <Card title="Timeline & Notes">
            <InputField
              label="Estimated Repair Days"
              value={estimatedDays}
              onChangeText={setEstimatedDays}
              keyboardType="numeric"
              placeholder="5"
            />
            <InputField
              label="Garage Notes (Optional)"
              value={notes}
              onChangeText={setNotes}
              multiline
              numberOfLines={2}
              placeholder="Genuine OEM parts, 6-month paint warranty..."
            />
            <Button
              title="Submit Repair Quote"
              variant="navy"
              size="lg"
              loading={submitting}
              onPress={handleSubmit}
            />
          </Card>
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bg },
  content: { padding: 14, paddingBottom: 34 },
  lineBox: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    padding: 11,
    marginBottom: 10,
    backgroundColor: '#fafcff',
  },
  lineHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  lineTitle: { fontSize: 12, fontWeight: '800', color: COLORS.navy },
  twoCol: { flexDirection: 'row', gap: 10 },
  totalBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.primarySoft,
    borderWidth: 1,
    borderColor: COLORS.primaryBorder,
    borderRadius: RADIUS.md,
    padding: 12,
    marginTop: 4,
  },
  totalLabel: { fontSize: 12, fontWeight: '700', color: COLORS.navy },
  totalValue: { fontSize: 16, fontWeight: '800', color: COLORS.navy },
});
