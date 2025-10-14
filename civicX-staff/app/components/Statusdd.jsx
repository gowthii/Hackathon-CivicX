import React from "react";
import { View, StyleSheet } from "react-native";
import { Menu, Button, Divider } from "react-native-paper";

export default function Statusdd({ status, onChangeStatus }) {
  const [visible, setVisible] = React.useState(false);

  const openMenu = () => setVisible(true);
  const closeMenu = () => setVisible(false);

  const statuses = ["Pending", "In Progress", "Resolved"];

  return (
    <Menu
      visible={visible}
      onDismiss={closeMenu}
      anchor={<Button onPress={openMenu}>{status}</Button>}
    >
      {statuses.map((s) => (
        <Menu.Item
          key={s}
          onPress={() => {
            onChangeStatus(s);
            closeMenu();
          }}
          title={s}
        />
      ))}
    </Menu>
  );
}
